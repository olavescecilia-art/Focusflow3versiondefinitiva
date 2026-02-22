
export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  icon: string;
};

export enum PriorityQuadrant {
  DO_FIRST = 'DO_FIRST',       // Urgente e Importante
  SCHEDULE = 'SCHEDULE',       // No Urgente pero Importante
  DELEGATE = 'DELEGATE',       // Urgente pero No Importante
  ELIMINATE = 'ELIMINATE'      // No Urgente ni Importante
}

export type RecurrenceType = 'once' | 'daily' | 'weekly' | 'monthly';

export type Task = {
  id: string;
  name: string;
  estimatedDuration: number; // en segundos
  categoryId: string;
  scheduledAt?: string; 
  quadrant: PriorityQuadrant;
  recurrence: RecurrenceType;
  completed?: boolean;
  lastCompletedAt?: string;
};

export type Routine = {
  id: string;
  name: string;
  taskIds: string[];
  color: string;
  scheduledAt?: string;
  recurrence?: RecurrenceType;
};

export type SessionTaskStatus = 'pending' | 'completed' | 'skipped';

export type SessionTask = Task & {
  actualDuration: number;
  status: SessionTaskStatus;
};

export type HistoryEntry = {
  id: string;
  date: string;
  totalEstimated: number;
  totalActual: number;
  tasks: {
    taskId: string;
    estimated: number;
    actual: number;
    categoryId: string;
    status: SessionTaskStatus;
  }[];
};
