import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { mockQuizzes } from '@/data/mock';
import styles from './index.module.scss';

export default function QuizPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuiz = mockQuizzes[currentIndex];

  const handleOptionSelect = useCallback((index: number) => {
    if (showResult) return; // Prevent changing answer after submission
    setSelectedOption(index);
  }, [showResult]);

  const handleSubmit = useCallback(() => {
    if (selectedOption === null) {
      Taro.showToast({ title: '请选择一个选项', icon: 'none' });
      return;
    }

    if (!showResult) {
      // Check answer
      if (selectedOption === currentQuiz.answer) {
        setScore(score + 1);
      }
      setShowResult(true);
    } else {
      // Next question or finish
      if (currentIndex < mockQuizzes.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedOption(null);
        setShowResult(false);
      } else {
        Taro.showModal({
          title: '答题完成',
          content: `您的得分是: ${score + (selectedOption === currentQuiz.answer ? 1 : 0)}/${mockQuizzes.length}`,
          showCancel: false,
          success: () => {
            // Reset
            setCurrentIndex(0);
            setSelectedOption(null);
            setShowResult(false);
            setScore(0);
          }
        });
      }
    }
  }, [selectedOption, showResult, currentQuiz, score, currentIndex]);

  return (
    <View className={styles.quizPage}>
      <View className={styles.container}>
        <View className={styles.header}>
          <Text className={styles.title}>反诈知识挑战</Text>
        </View>

        <View className={styles.quizCard}>
          <View className={styles.questionHeader}>
            <Text className={styles.questionIndex}>题目 {currentIndex + 1} / {mockQuizzes.length}</Text>
            <View className={styles.questionText}>{currentQuiz.question}</View>
          </View>

          <View className={styles.optionsList}>
            {currentQuiz.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = showResult && idx === currentQuiz.answer;
              const isWrong = showResult && isSelected && idx !== currentQuiz.answer;
              
              return (
                <View 
                  key={idx} 
                  className={classnames(
                    styles.optionItem, 
                    isSelected && !showResult && styles.selected,
                    isCorrect && styles.correct,
                    isWrong && styles.wrong
                  )}
                  onClick={() => handleOptionSelect(idx)}
                >
                  {String.fromCharCode(65 + idx)}. {option}
                </View>
              );
            })}
          </View>

          {showResult && (
            <View className={styles.resultArea}>
              <Text className={styles.resultText}>
                {selectedOption === currentQuiz.answer ? '回答正确！' : '回答错误！'}
              </Text>
              <Text style={{ color: '#4E5969', fontSize: '26rpx' }}>
                正确答案是：{String.fromCharCode(65 + currentQuiz.answer)}
              </Text>
            </View>
          )}

          <View className={styles.actionArea}>
            <Button 
              className={classnames(styles.submitBtn, selectedOption === null && styles.disabled)} 
              onClick={handleSubmit}
            >
              {!showResult ? '确认提交' : (currentIndex < mockQuizzes.length - 1 ? '下一题' : '查看结果')}
            </Button>
          </View>
        </View>
      </View>
    </View>
  );
}
