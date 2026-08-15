import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { quizService, DynamicQuestion } from '@/services/quizService';
import styles from './index.module.scss';

export default function DynamicQuizPage() {
  const router = useRouter();
  
  // 处理微信扫码带来的 scene 参数，以及普通的 sessionId 参数
  // 微信扫码直接进入小程序时，参数通常挂载在 scene 上
  const getSessionId = () => {
    if (router.params.scene) {
      // scene 需要 decode
      return decodeURIComponent(router.params.scene);
    }
    return router.params.sessionId || 'default_session';
  };

  const sessionId = getSessionId();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<DynamicQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    // 页面加载时加入会话并获取第一题
    const initSession = async () => {
      setLoading(true);
      try {
        const q = await quizService.joinSession(sessionId);
        setCurrentQuestion(q);
      } catch (err) {
        Taro.showToast({ title: '加入会话失败', icon: 'none' });
      } finally {
        setLoading(false);
      }
    };
    initSession();
  }, [sessionId]);

  const handleOptionSelect = useCallback((index: number) => {
    if (submitting || showResult || currentQuestion?.isLast) return;
    setSelectedOption(index);
  }, [submitting, showResult, currentQuestion?.isLast]);

  const handleSubmit = useCallback(async () => {
    if (currentQuestion?.isLast) {
      // 如果是最后一题，点击按钮则返回首页
      Taro.switchTab({ url: '/pages/home/index' });
      return;
    }

    if (selectedOption === null) {
      Taro.showToast({ title: '请选择一个选项', icon: 'none' });
      return;
    }

    // 对于 AI 定制的普通题目，先展示正确与否，再进行下一题
    if (currentQuestion?.answer !== undefined && !showResult) {
      setShowResult(true);
      return;
    }

    setSubmitting(true);
    try {
      const nextQ = await quizService.submitAnswer(sessionId, currentQuestion!.id, selectedOption);
      setCurrentQuestion(nextQ);
      setSelectedOption(null); // 清空选项
      setShowResult(false);
    } catch (err) {
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  }, [currentQuestion, selectedOption, showResult, sessionId]);

  if (loading) {
    return (
      <View className={styles.dynamicQuizPage}>
        <View className={styles.loadingWrapper}>加载题目中...</View>
      </View>
    );
  }

  if (!currentQuestion) {
    return (
      <View className={styles.dynamicQuizPage}>
        <View className={styles.loadingWrapper}>无法获取题目信息</View>
      </View>
    );
  }

  return (
    <View className={styles.dynamicQuizPage}>
      <View className={styles.container}>
        <View className={styles.quizCard}>
          <View className={styles.questionHeader}>
            <View className={styles.questionText}>{currentQuestion.question}</View>
          </View>

          <View className={styles.optionsList}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = showResult && currentQuestion.answer !== undefined && idx === currentQuestion.answer;
              const isWrong = showResult && currentQuestion.answer !== undefined && isSelected && idx !== currentQuestion.answer;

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
                  {option}
                </View>
              );
            })}
          </View>

          {showResult && currentQuestion.answer !== undefined && (
            <View className={styles.explanationArea}>
              <Text className={styles.explanationTitle}>
                {selectedOption === currentQuestion.answer ? '回答正确！' : '回答错误！'}
              </Text>
              <Text className={styles.explanationText}>
                {currentQuestion.explanation || '正确答案是：' + currentQuestion.options[currentQuestion.answer]}
              </Text>
            </View>
          )}

          {currentQuestion.isLast && currentQuestion.explanation && !showResult && (
            <View className={styles.explanationArea}>
              <Text className={styles.explanationTitle}>警方提示</Text>
              <Text className={styles.explanationText}>{currentQuestion.explanation}</Text>
            </View>
          )}

          <View className={styles.actionArea}>
            <Button 
              className={classnames(
                styles.submitBtn, 
                (selectedOption === null && !currentQuestion.isLast) && styles.disabled,
                submitting && styles.disabled
              )} 
              onClick={handleSubmit}
              disabled={submitting || (selectedOption === null && !currentQuestion.isLast)}
            >
              {submitting ? '提交中...' : (currentQuestion.isLast ? '完成并返回' : (showResult ? '下一题' : '确认选择'))}
            </Button>
          </View>
        </View>
      </View>
    </View>
  );
}
