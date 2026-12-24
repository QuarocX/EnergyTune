import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageService from '../storage';

const DAY = '2026-01-15';
const fullEntry = {
  energyLevels: { morning: 7, afternoon: 6, evening: 5 },
  stressLevels: { morning: 3, afternoon: 4, evening: 2 },
  energySources: 'Good sleep, coffee',
  stressSources: 'Deadline',
  notes: '',
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

const importAll = async (content, format, mode) => {
  await StorageService.importData(content, format, mode);
  return StorageService.finalizeImport();
};

describe('saving entries', () => {
  it('keeps the other periods when one level changes', async () => {
    await StorageService.saveEntry(DAY, fullEntry);
    await StorageService.updateEnergyLevel(DAY, 'morning', 9);
    const entry = await StorageService.getEntry(DAY);
    expect(entry.energyLevels).toEqual({ morning: 9, afternoon: 6, evening: 5 });
    expect(entry.stressLevels).toEqual(fullEntry.stressLevels);
  });

  it('returns an empty entry for an unknown day', async () => {
    const entry = await StorageService.getEntry(DAY);
    expect(entry.energyLevels).toEqual({ morning: null, afternoon: null, evening: null });
  });
});

describe.each(['json', 'csv'])('%s export and import', (format) => {
  it.each([
    ['plain text', 'Good sleep'],
    ['commas and quotes', 'Sleep, "real" coffee'],
    ['line breaks', 'Good sleep\nMorning run\n\nCoffee'],
  ])('restores entries with %s', async (_, energySources) => {
    await StorageService.saveEntry(DAY, { ...fullEntry, energySources });
    await StorageService.saveEntry('2026-01-16', fullEntry);
    const { data } = await StorageService.exportData(format);
    await StorageService.clearAllData();

    const result = await importAll(data, format);

    expect(result.importedCount).toBe(2);
    expect(await StorageService.getEntry(DAY)).toMatchObject({ ...fullEntry, energySources });
  });
});

describe('import validation', () => {
  it('drops levels outside 1-10', async () => {
    const levels = { morning: 99, afternoon: -1, evening: 6 };
    await importAll(JSON.stringify([{ date: DAY, energyLevels: levels }]), 'json');
    const entry = await StorageService.getEntry(DAY);
    expect(entry.energyLevels).toEqual({ morning: null, afternoon: null, evening: 6 });
  });

  it.each(['2026-02-31', '15.01.2026', ''])('rejects the date "%s"', async (date) => {
    const content = JSON.stringify([{ ...fullEntry, date }]);
    await expect(StorageService.importData(content, 'json')).rejects.toThrow('No valid entries');
  });

  it('reads CSV files with Windows line endings', async () => {
    await StorageService.saveEntry(DAY, fullEntry);
    const { data } = await StorageService.exportData('csv');
    await StorageService.clearAllData();
    await importAll(`\uFEFF${data.replace(/\n/g, '\r\n')}`, 'csv');
    expect(await StorageService.getEntry(DAY)).toMatchObject(fullEntry);
  });

  it('keeps existing days when merging and removes them when replacing', async () => {
    await StorageService.saveEntry('2026-01-01', fullEntry);
    const content = JSON.stringify([{ ...fullEntry, date: DAY }]);
    expect((await importAll(content, 'json', 'merge')).totalEntries).toBe(2);
    expect((await importAll(content, 'json', 'replace')).totalEntries).toBe(1);
  });
});
