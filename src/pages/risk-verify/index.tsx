import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Input, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { aiService } from '@/services/aiService';
import styles from './index.module.scss';

export default function RiskVerifyPage() {
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleInput = useCallback((e: any) => {
    setInputValue(e.detail.value);
  }, []);

  const handleVerify = useCallback(async () => {
    if (!inputValue.trim()) {
      Taro.showToast({ title: '请输入需要核验的账号或网址', icon: 'none' });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // 利用 AI 进行模拟风险核验
      const prompt = '你是一个专业的反诈骗系统。用户将输入一个电话号码、银行账号、QQ/微信账号或网址。请你分析其潜在风险，并给出核验结果。如果看起来是正常的，可以说风险较低；如果是可疑的格式或常见的诈骗特征，请提示高风险。';
      const response = await aiService._requestAI(prompt, inputValue);
      setResult(response);
    } catch (error: any) {
      const errMsg = error.message || '核验失败，请稍后重试';
      Taro.showToast({ title: errMsg, icon: 'none', duration: 3000 });
      setResult(`请求失败，错误详情: ${errMsg}`);
    } finally {
      setLoading(false);
    }
  }, [inputValue]);

  const isSubmitDisabled = loading || !inputValue.trim();

  return (
    <View className={styles.riskVerifyPage}>
      <View className={styles.bgDecoration}>
        <View className={styles.glowTop} />
      </View>

      <View className={styles.container}>
        <View className={styles.header}>
          <View className={styles.titleWrapper}>
            <Text className={styles.titleIcon}>🔍</Text>
            <Text className={styles.title}>风险核验</Text>
          </View>
          <View className={styles.subtitle}>极速排查可疑账号与网址</View>
        </View>

        <View className={styles.inputCard}>
          <View className={styles.inputWrapper}>
            <Input
              className={styles.input}
              placeholder="请输入电话/QQ/微信/银行卡/网址..."
              placeholderClass={styles.placeholder}
              value={inputValue}
              onInput={handleInput}
            />
          </View>
          
          <Button 
            className={classnames(
              styles.submitBtn, 
              isSubmitDisabled && styles.disabled,
              loading && styles.loading
            )}
            onClick={handleVerify}
            disabled={isSubmitDisabled}
          >
            {loading ? (
              <View className={styles.btnContent}>
                <View className={styles.spinner} />
                <Text>正在联网核验...</Text>
              </View>
            ) : (
              <View className={styles.btnContent}>
                <Text className={styles.btnIcon}>🛡️</Text>
                <Text>立即核验</Text>
              </View>
            )}
          </Button>
        </View>

        {result && (
          <View className={classnames(styles.resultCard, styles.show)}>
            <View className={styles.resultHeader}>
              <View className={styles.resultIconWrapper}>
                <Text className={styles.icon}>📋</Text>
              </View>
              <View className={styles.resultTitleGroup}>
                <Text className={styles.title}>核验报告</Text>
                <Text className={styles.time}>刚刚生成</Text>
              </View>
            </View>
            <ScrollView className={styles.resultContent} scrollY>
              <Text className={styles.resultText}>{result}</Text>
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
}
