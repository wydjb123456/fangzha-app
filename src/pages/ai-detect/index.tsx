import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Textarea, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { aiService } from '@/services/aiService';
import styles from './index.module.scss';

type DetectMode = 'scam' | 'ai_text' | 'ai_image';

export default function AiDetectPage() {
  const [mode, setMode] = useState<DetectMode>('scam');
  const [inputText, setInputText] = useState('');
  const [tempImagePath, setTempImagePath] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleInput = useCallback((e: any) => {
    setInputText(e.detail.value);
  }, []);

  const handleChooseImage = useCallback(async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });
      
      setTempImagePath(res.tempFilePaths[0]);
    } catch (error) {
      console.log('选择图片失败或取消', error);
    }
  }, []);

  const handleDetect = useCallback(async () => {
    if (mode !== 'ai_image' && !inputText.trim()) {
      Taro.showToast({ title: '请输入需要检测的内容', icon: 'none' });
      return;
    }

    if (mode === 'ai_image' && !tempImagePath) {
      Taro.showToast({ title: '请先上传需要检测的图片', icon: 'none' });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let response = '';
      if (mode === 'scam') {
        response = await aiService.detectScam(inputText);
      } else if (mode === 'ai_text') {
        response = await aiService.detectAIGeneratedText(inputText);
      } else if (mode === 'ai_image') {
        // 只有在检测时才读取 base64，避免存储在大状态中导致 setData 性能问题
        const fileSystemManager = Taro.getFileSystemManager();
        const base64Data = fileSystemManager.readFileSync(tempImagePath, 'base64');
        const fullBase64 = `data:image/jpeg;base64,${base64Data}`;
        response = await aiService.detectAIGeneratedImage(fullBase64, inputText);
      }
      setResult(response);
    } catch (error: any) {
      const errMsg = error.message || '识别失败，请稍后重试';
      Taro.showToast({ title: errMsg, icon: 'none', duration: 3000 });
      setResult(`请求失败，错误详情: ${errMsg}`);
      console.error('Detection error:', error);
    } finally {
      setLoading(false);
    }
  }, [mode, inputText, tempImagePath]);

  const isSubmitDisabled = loading || (mode !== 'ai_image' && !inputText.trim()) || (mode === 'ai_image' && !tempImagePath);

  return (
    <ScrollView className={styles.aiDetectPage} scrollY>
      <View className={styles.pageInner}>
        {/* 顶部背景装饰 */}
        <View className={styles.bgDecoration}>
          <View className={styles.glowTop} />
        </View>

        <View className={styles.container}>
          <View className={styles.header}>
            <View className={styles.titleWrapper}>
              <Text className={styles.titleIcon}>🛡️</Text>
              <Text className={styles.title}>智能识别中心</Text>
            </View>
            <View className={styles.subtitle}>AI 驱动 · 精准拦截 · 溯源鉴别</View>
          </View>

          <View className={styles.modeTabs}>
            <View 
              className={classnames(styles.tabItem, mode === 'scam' && styles.active)} 
              onClick={() => { setMode('scam'); setResult(null); }}
            >
              <Text className={styles.tabIcon}>💬</Text>
              <Text>风险分析</Text>
            </View>
            <View 
              className={classnames(styles.tabItem, mode === 'ai_text' && styles.active)} 
              onClick={() => { setMode('ai_text'); setResult(null); }}
            >
              <Text className={styles.tabIcon}>📝</Text>
              <Text>文案鉴别</Text>
            </View>
            <View 
              className={classnames(styles.tabItem, mode === 'ai_image' && styles.active)} 
              onClick={() => { setMode('ai_image'); setResult(null); }}
            >
              <Text className={styles.tabIcon}>🖼️</Text>
              <Text>图像鉴别</Text>
            </View>
          </View>

          <View className={styles.inputCard}>
            {mode === 'ai_image' && (
              <View className={styles.imageUploader} onClick={handleChooseImage}>
                {tempImagePath ? (
                  <View className={styles.previewWrapper}>
                    <Image className={styles.previewImage} src={tempImagePath} mode="aspectFill" />
                    <View className={styles.reselectMask}>
                      <Text className={styles.reselectText}>点击重新选择</Text>
                    </View>
                  </View>
                ) : (
                  <View className={styles.uploadPlaceholder}>
                    <View className={styles.uploadIconWrapper}>
                      <Text className={styles.uploadIcon}>📷</Text>
                    </View>
                    <Text className={styles.uploadTitle}>上传可疑图片</Text>
                    <Text className={styles.uploadDesc}>支持 JPG, PNG 格式，AI 将分析图像特征</Text>
                  </View>
                )}
              </View>
            )}

            <View className={styles.textAreaWrapper}>
              <Textarea
                className={styles.textArea}
                placeholder={mode === 'ai_image' ? "在此补充文字说明（可选）..." : "请将可疑的聊天记录、短信、文章等内容粘贴到此处..."}
                placeholderClass={styles.placeholder}
                value={inputText}
                onInput={handleInput}
                maxlength={1000}
              />
              <View className={styles.wordCount}>{inputText.length}/1000</View>
            </View>
            
            <Button 
              className={classnames(
                styles.submitBtn, 
                isSubmitDisabled && styles.disabled,
                loading && styles.loading
              )}
              onClick={handleDetect}
              disabled={isSubmitDisabled}
            >
              {loading ? (
                <View className={styles.btnContent}>
                  <View className={styles.spinner} />
                  <Text>AI 深度分析中...</Text>
                </View>
              ) : (
                <View className={styles.btnContent}>
                  <Text className={styles.btnIcon}>✨</Text>
                  <Text>立即检测</Text>
                </View>
              )}
            </Button>
          </View>

          {result && (
            <View className={classnames(styles.resultCard, styles.show)}>
              <View className={styles.resultHeader}>
                <View className={styles.resultIconWrapper}>
                  <Text className={styles.icon}>🎯</Text>
                </View>
                <View className={styles.resultTitleGroup}>
                  <Text className={styles.title}>分析报告</Text>
                  <Text className={styles.time}>刚刚生成</Text>
                </View>
              </View>
              <View className={styles.resultContent}>
                <Text className={styles.resultText} userSelect>{result}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
