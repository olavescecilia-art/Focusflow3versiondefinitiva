
import React from 'react';
import { Category, Task, Routine, PriorityQuadrant } from './types';

export const COLORS = {
  bg: '#F5F1ED',
  text: '#4A423C',
  accent: '#A8C69F',
  accentDark: '#8BA88E',
  peach: '#F9E2D2',
  sky: '#D4E1F5',
  lavender: '#E1D5E7',
  mint: '#E8F0E8',
  terracotta: '#F7E7E2'
};

export const INITIAL_CATEGORIES: Category[] = [
  { id: '1', name: 'Work', color: '#E1D5E7', icon: 'work' },
  { id: '2', name: 'Study', color: '#D4E1F5', icon: 'auto_stories' },
  { id: '3', name: 'Health', color: '#F9E2D2', icon: 'fitness_center' },
  { id: '4', name: 'Personal', color: '#E8F0E8', icon: 'person' },
];

// Added missing quadrant and recurrence properties to satisfy the Task type
export const INITIAL_TASKS: Task[] = [
  { id: 't1', name: 'Email Triaging', estimatedDuration: 900, categoryId: '1', quadrant: PriorityQuadrant.DO_FIRST, recurrence: 'once' },
  { id: 't2', name: 'Reading React Docs', estimatedDuration: 1800, categoryId: '2', quadrant: PriorityQuadrant.SCHEDULE, recurrence: 'once' },
  { id: 't3', name: 'Yoga Session', estimatedDuration: 1200, categoryId: '3', quadrant: PriorityQuadrant.SCHEDULE, recurrence: 'once' },
];

export const INITIAL_ROUTINES: Routine[] = [
  { id: 'r1', name: 'Morning Startup', taskIds: ['t1', 't3'], color: '#FCE4D6' }
];
