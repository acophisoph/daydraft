export type TaskStatus = 'backlog' | 'today' | 'done';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  notes?: string;
  status: TaskStatus;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface DayPlan {
  id: string;
  user_id: string;
  plan_date: string;
  completed_at?: string;
  reflection_note?: string;
  created_at: string;
}

export interface DayPlanTask {
  id: string;
  plan_id: string;
  task_id: string;
  user_id: string;
  time_estimate_minutes: number;
  position: number;
  completed_at?: string;
  task?: Task;
}

export interface UserSettings {
  user_id: string;
  day_start_time: string;
  is_pro: boolean;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
