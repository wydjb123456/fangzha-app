import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { mockAlerts, mockArticles } from '@/data/mock';
import styles from './index.module.scss';

export default function HomePage() {
  const latestAlert = mockAlerts[0];
  const recentArticles = mockArticles.slice(0, 3);

  const navigateToKnowledge = () => {
    Taro.switchTab({ url: '/pages/knowledge/index' });
  };

  const handleActionClick = (type: string) => {
    if (type === '风险核验') {
      Taro.navigateTo({ url: '/pages/risk-verify/index' });
    } else {
      Taro.showToast({
        title: `${type}功能开发中`,
        icon: 'none'
      });
    }
  };

  const handleScanClick = async () => {
    try {
      const res = await Taro.scanCode({
        onlyFromCamera: false,
        scanType: ['qrCode']
      });
      console.log('扫码结果', res);
      // 假设扫码结果如果是 activity_xxx 则进入加入活动页面
      const scanResult = res.result || '';
      if (scanResult.startsWith('act_')) {
        Taro.navigateTo({
          url: `/pages/activity-join/index?activityId=${encodeURIComponent(scanResult)}`
        });
      } else {
        const sessionId = scanResult || `session_${Date.now()}`;
        Taro.navigateTo({
          url: `/pages/dynamic-quiz/index?sessionId=${encodeURIComponent(sessionId)}`
        });
      }
    } catch (error) {
      console.log('扫码失败或取消', error);
      // H5/Web 环境可能不支持 scanCode，为了演示可以模拟扫码
      if (process.env.TARO_ENV === 'h5') {
        Taro.showModal({
          title: '模拟扫码',
          content: '请选择模拟扫码类型',
          cancelText: '普通答题',
          confirmText: '活动答题',
          success: (res) => {
            if (res.confirm) {
              Taro.navigateTo({
                url: `/pages/activity-join/index?activityId=act_demo`
              });
            } else {
              Taro.navigateTo({
                url: `/pages/dynamic-quiz/index?sessionId=demo_session_123`
              });
            }
          }
        });
      }
    }
  };

  return (
    <ScrollView className={styles.homePage} scrollY>
      <View className={styles.pageInner}>
        <View className={styles.bgDecoration}>
          <View className={styles.glowTop} />
        </View>

        <View className={styles.container}>
          <View className={styles.header}>
            <Text className={styles.title}>全民反诈</Text>
            <Text className={styles.subtitle}>智能守护您的财产安全</Text>
          </View>

          <View className={styles.alertCard}>
            <View className={styles.alertIcon}>!</View>
            <View className={styles.alertContent}>
              <View className={styles.alertTitle}>紧急预警</View>
              <View className={styles.alertText} userSelect>{latestAlert.content}</View>
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.quickActions}>
              <View className={styles.actionBtn} onClick={() => Taro.navigateTo({ url: '/pages/ai-detect/index' })}>
                <View className={classnames(styles.actionIcon, styles.ai)}>智</View>
                <Text className={styles.actionText}>AI 识别</Text>
              </View>
              <View className={styles.actionBtn} onClick={handleScanClick}>
                <View className={classnames(styles.actionIcon, styles.scan)}>扫</View>
                <Text className={styles.actionText}>扫码答题</Text>
              </View>
              <View className={styles.actionBtn} onClick={() => handleActionClick('风险核验')}>
                <View className={classnames(styles.actionIcon, styles.verify)}>核</View>
                <Text className={styles.actionText}>风险核验</Text>
              </View>
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>防骗知识</Text>
              <Text className={styles.moreBtn} onClick={navigateToKnowledge}>查看更多</Text>
            </View>
            
            <View className={styles.articleList}>
              {recentArticles.map(article => (
                <View 
                  key={article.id} 
                  className={styles.articleCard}
                  onClick={() => Taro.navigateTo({ url: `/pages/article-detail/index?id=${article.id}` })}
                >
                  <Image className={styles.articleImage} src={article.image} mode="aspectFill" />
                  <View className={styles.articleInfo}>
                    <View className={styles.articleTitle}>{article.title}</View>
                    <View className={styles.articleMeta}>
                      <Text className={styles.categoryTag}>{article.category}</Text>
                      <Text className={styles.views}>{article.views} 浏览</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
