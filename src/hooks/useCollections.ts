import { useCallback, useEffect, useState } from 'react';
import type { CollectionIcon, CollectionItem } from '../types/todo';
import { DEFAULT_COLLECTIONS } from '../lib/tasks';

const COLLECTIONS_KEY = 'oc.collections.v1';

const VALID_ICONS: CollectionIcon[] = [
  'folder',
  'briefcase',
  'user',
  'palette',
  'flame',
  'code',
  'book',
  'star',
];

function loadCollections(): CollectionItem[] {
  try {
    const raw = localStorage.getItem(COLLECTIONS_KEY);
    if (!raw) return DEFAULT_COLLECTIONS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_COLLECTIONS;
    const list = parsed
      .map(item => {
        if (!item || typeof item !== 'object') return null;
        const obj = item as Record<string, unknown>;
        const name = typeof obj.name === 'string' ? obj.name.slice(0, 32).trim() : '';
        if (!name) return null;
        const icon = VALID_ICONS.find(i => i === obj.icon) ?? 'folder';
        return { name, icon };
      })
      .filter((c): c is CollectionItem => c !== null);

    if (!list.length) return DEFAULT_COLLECTIONS;
    if (!list.some(c => c.name.toLowerCase() === 'general')) {
      list.push({ name: 'General', icon: 'folder' });
    }
    return list;
  } catch {
    return DEFAULT_COLLECTIONS;
  }
}

export function useCollections() {
  const [collections, setCollections] = useState<CollectionItem[]>(loadCollections);

  useEffect(() => {
    try {
      localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
    } catch {
      /* ignore storage quota/private mode errors */
    }
  }, [collections]);

  const addCollection = useCallback((rawName: string, icon: CollectionIcon = 'folder') => {
    const name = rawName.slice(0, 32).trim();
    if (!name) return false;
    let added = false;
    setCollections(prev => {
      if (prev.some(c => c.name.toLowerCase() === name.toLowerCase())) return prev;
      added = true;
      return [...prev, { name, icon }];
    });
    return added;
  }, []);

  const renameCollection = useCallback((oldName: string, rawNewName: string) => {
    if (oldName.toLowerCase() === 'general') return false;
    const newName = rawNewName.slice(0, 32).trim();
    if (!newName) return false;
    let renamed = false;
    setCollections(prev => {
      if (
        oldName.toLowerCase() !== newName.toLowerCase() &&
        prev.some(c => c.name.toLowerCase() === newName.toLowerCase())
      ) {
        return prev;
      }
      renamed = true;
      return prev.map(c => (c.name === oldName ? { ...c, name: newName } : c));
    });
    return renamed;
  }, []);

  const deleteCollection = useCallback((name: string) => {
    if (name.toLowerCase() === 'general') return;
    setCollections(prev => prev.filter(c => c.name !== name));
  }, []);

  return {
    collections,
    addCollection,
    renameCollection,
    deleteCollection,
    setCollections,
  };
}
