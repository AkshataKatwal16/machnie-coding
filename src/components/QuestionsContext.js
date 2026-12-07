'use client';
import { createContext, useContext } from 'react';

export const QuestionsContext = createContext([]);
export const useQuestions = () => useContext(QuestionsContext);
