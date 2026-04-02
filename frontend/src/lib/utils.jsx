import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const getStatusColor = (statusName) => {
  const colors = {
    TODO: 'bg-gray-500 text-white',
    DOING: 'bg-blue-500 text-white',
    REVIEW: 'bg-yellow-500 text-white',
    DONE: 'bg-green-500 text-white',
    BLOCKED: 'bg-red-500 text-white',
  };
  return colors[statusName] || 'bg-gray-500 text-white';
};

export const getPriorityColor = (priorityName) => {
  const colors = {
    LOW: 'bg-green-100 text-green-800 border-green-300',
    MEDIUM: 'bg-blue-100 text-blue-800 border-blue-300',
    HIGH: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    URGENT: 'bg-red-100 text-red-800 border-red-300',
  };
  return colors[priorityName] || 'bg-gray-100 text-gray-800 border-gray-300';
};
