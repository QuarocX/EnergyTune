import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import StorageService from '../services/storage';
import { toDays } from '../insights/insights';

/** All logged days, oldest first. Reloads whenever the screen comes into focus. */
export const useDays = () => {
  const [days, setDays] = useState(null);

  const refresh = useCallback(async () => {
    setDays(toDays(Object.values(await StorageService.getAllEntries())));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { days, refresh };
};
