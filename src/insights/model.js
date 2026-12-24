/**
 * Estimates how much each topic moves a daily rating, for one person.
 *
 * Bayesian linear regression with AR(1) errors:
 *   rating = baseline + weekend + trend + topic effects + noise that carries over between days
 *
 * - All topics are estimated together, so one topic does not get credit for another
 *   that tends to happen on the same day.
 * - Topic effects are pulled towards zero. Rare topics need stronger evidence.
 * - How strongly to pull, and how much one day carries into the next, is averaged over a
 *   grid, weighted by how well each setting explains the data.
 */

const CARRY_OVER = [0, 0.2, 0.4, 0.6, 0.8];
const EFFECT_SIZES = [0.05, 0.15, 0.3, 0.6, 1.2]; // prior effect size, relative to the noise
const COVARIATE_PRECISION = 0.01;
const RANGE_WIDTH = 2.1; // holds the true effect in about 9 of 10 simulated cases

/** Lower-triangular L with L·Lᵀ = matrix. */
const cholesky = (matrix) => {
  const size = matrix.length;
  const lower = matrix.map(() => new Float64Array(size));
  for (let i = 0; i < size; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i][j];
      for (let k = 0; k < j; k++) sum -= lower[i][k] * lower[j][k];
      lower[i][j] = i === j ? Math.sqrt(sum) : sum / lower[j][j];
    }
  }
  return lower;
};

const invertLower = (lower) => {
  const size = lower.length;
  const inverse = lower.map(() => new Float64Array(size));
  for (let column = 0; column < size; column++) {
    for (let i = column; i < size; i++) {
      let sum = i === column ? 1 : 0;
      for (let k = column; k < i; k++) sum -= lower[i][k] * inverse[k][column];
      inverse[i][column] = sum / lower[i][i];
    }
  }
  return inverse;
};

/** Standard normal cumulative distribution (Abramowitz & Stegun 7.1.26). */
export const normalCdf = (z) => {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const tail =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 1 - tail / 2 : tail / 2;
};

/** Removes the part of each day that is explained by the day before, allowing for gaps. */
const whiten = (rows, dayNumbers, rho) => {
  let logDeterminant = 0;
  const whitened = rows.map((row, i) => {
    if (i === 0 || rho === 0) return row;
    const carried = rho ** (dayNumbers[i] - dayNumbers[i - 1]);
    const scale = 1 / Math.sqrt(1 - carried * carried);
    logDeterminant -= 2 * Math.log(scale);
    return row.map((value, column) => (value - carried * rows[i - 1][column]) * scale);
  });
  return { whitened, logDeterminant };
};

/**
 * @param {number[]} ratings one rating per logged day, oldest first
 * @param {number[]} dayNumbers calendar day index of each rating
 * @param {number[][]} covariates per day: things to account for (the baseline is added here)
 * @param {number[][]} topics per day: 1 when the topic was mentioned, otherwise 0
 * @param {number[]} priorScales per topic: below 1 means a large effect is less expected up front
 * @returns {Array<{effect, low, high, certainty}>} per topic, in rating points.
 *   low/high is the likely range; certainty is the probability that the direction is right.
 */
export const estimateEffects = ({ ratings, dayNumbers, covariates, topics, priorScales }) => {
  const count = ratings.length;
  const mean = ratings.reduce((sum, value) => sum + value, 0) / count;
  const spread = Math.sqrt(ratings.reduce((sum, value) => sum + (value - mean) ** 2, 0) / count);
  const topicCount = topics[0]?.length ?? 0;
  if (topicCount === 0) return [];
  if (spread < 1e-6) return topics[0].map(() => ({ effect: 0, low: 0, high: 0, certainty: 0.5 }));

  const fixedCount = covariates[0].length + 1;
  const size = fixedCount + topicCount;
  const rows = ratings.map((rating, i) => [1, ...covariates[i], ...topics[i], (rating - mean) / spread]);
  const fits = [];

  for (const rho of CARRY_OVER) {
    const { whitened, logDeterminant } = whiten(rows, dayNumbers, rho);
    const gram = Array.from({ length: size + 1 }, () => new Float64Array(size + 1));
    for (const row of whitened) {
      for (let i = 0; i <= size; i++) {
        if (row[i] === 0) continue;
        for (let j = 0; j <= i; j++) gram[i][j] += row[i] * row[j];
      }
    }

    for (const effectSize of EFFECT_SIZES) {
      const topicPrecision = 1 / effectSize ** 2;
      const precision = gram.slice(0, size).map((row, i) => {
        const copy = row.slice(0, size);
        copy[i] += i < fixedCount ? COVARIATE_PRECISION : topicPrecision / priorScales[i - fixedCount] ** 2;
        return copy;
      });
      const inverse = invertLower(cholesky(precision));
      const projected = inverse.map((row) => row.reduce((sum, value, k) => sum + value * gram[size][k], 0));

      const shape = 1 + count / 2;
      const rate = 0.5 + 0.5 * (gram[size][size] - projected.reduce((sum, value) => sum + value * value, 0));
      const logEvidence =
        inverse.reduce((sum, row, i) => sum + Math.log(row[i]), 0) +
        (topicCount / 2) * Math.log(topicPrecision) -
        shape * Math.log(rate) -
        logDeterminant / 2;

      const noise = rate / (shape - 1);
      const estimates = [];
      for (let column = fixedCount; column < size; column++) {
        let estimate = 0;
        let variance = 0;
        for (let k = column; k < size; k++) {
          estimate += inverse[k][column] * projected[k];
          variance += inverse[k][column] ** 2;
        }
        estimates.push({ estimate, variance: variance * noise });
      }
      fits.push({ logEvidence, estimates });
    }
  }

  const best = Math.max(...fits.map((fit) => fit.logEvidence));
  const weights = fits.map((fit) => Math.exp(fit.logEvidence - best));
  const total = weights.reduce((sum, weight) => sum + weight, 0);

  return topics[0].map((_, topic) => {
    let effect = 0;
    let square = 0;
    let positive = 0;
    fits.forEach((fit, i) => {
      const weight = weights[i] / total;
      const { estimate, variance } = fit.estimates[topic];
      effect += weight * estimate;
      square += weight * (variance + estimate ** 2);
      positive += weight * normalCdf(estimate / Math.sqrt(variance));
    });
    const deviation = Math.sqrt(Math.max(square - effect ** 2, 0));
    return {
      effect: effect * spread,
      low: (effect - RANGE_WIDTH * deviation) * spread,
      high: (effect + RANGE_WIDTH * deviation) * spread,
      certainty: Math.max(positive, 1 - positive),
    };
  });
};
