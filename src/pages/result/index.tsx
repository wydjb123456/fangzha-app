import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';

export default function ResultPage() {
  const router = useRouter();
  // 可以接收分数或者正确题目数等参数
  const score = router.params.score || '100';

  const handleBackHome = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  return (
    <View className={styles.resultPage}>
      <View className={styles.scoreCard}>
        <View className={styles.iconWrapper}>
          <Text className={styles.icon}>🏆</Text>
        </View>
        <Text className={styles.title}>答题完成</Text>
        <Text className={styles.desc}>
          您的得分为 {score} 分！{'\n'}
          防骗意识非常出色，继续保持！
        </Text>
      </View>

      <Button className={styles.actionBtn} onClick={handleBackHome}>
        返回首页
      </Button>
    </View>
  );
}
