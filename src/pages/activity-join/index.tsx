import React, { useState } from 'react';
import { View, Text, ScrollView, Picker, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { quizService } from '@/services/quizService';

export default function ActivityJoinPage() {
  const router = useRouter();
  const activityId = router.params.activityId || 'unknown';

  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [education, setEducation] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const genderOptions = ['男', '女', '保密'];
  const eduOptions = ['高中及以下', '大专', '本科', '硕士及以上'];
  const maritalOptions = ['未婚', '已婚', '离异', '保密'];

  const handleSubmit = async () => {
    if (!age || !gender || !education || !maritalStatus) {
      Taro.showToast({ title: '请填写完整的调查信息', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const userInfo = { age, gender, education, maritalStatus };
      // 创建针对性的答题会话
      const sessionId = await quizService.createTargetedSession(userInfo);
      
      Taro.navigateTo({
        url: `/pages/dynamic-quiz/index?sessionId=${encodeURIComponent(sessionId)}`
      });
    } catch (err) {
      Taro.showToast({ title: '生成答题失败，请重试', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={styles.activityJoinPage}>
      <View className={styles.container}>
        <View className={styles.header}>
          <Text className={styles.title}>加入活动</Text>
          <Text className={styles.subtitle}>为了给您提供更精准的反诈知识，请完善以下信息</Text>
        </View>

        <View className={styles.formCard}>
          <View className={styles.formItem}>
            <Text className={styles.label}>您的年龄</Text>
            <Picker 
              mode="selector" 
              range={Array.from({length: 80}, (_, i) => `${i + 15}岁`)} 
              onChange={(e) => setAge(`${e.detail.value + 15}岁`)}
            >
              <View className={classnames(styles.pickerBox, !age && styles.placeholder)}>
                {age || '请选择您的年龄'}
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <Text className={styles.label}>性别</Text>
            <Picker 
              mode="selector" 
              range={genderOptions} 
              onChange={(e) => setGender(genderOptions[e.detail.value])}
            >
              <View className={classnames(styles.pickerBox, !gender && styles.placeholder)}>
                {gender || '请选择性别'}
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <Text className={styles.label}>学历</Text>
            <Picker 
              mode="selector" 
              range={eduOptions} 
              onChange={(e) => setEducation(eduOptions[e.detail.value])}
            >
              <View className={classnames(styles.pickerBox, !education && styles.placeholder)}>
                {education || '请选择学历'}
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <Text className={styles.label}>婚姻状况</Text>
            <Picker 
              mode="selector" 
              range={maritalOptions} 
              onChange={(e) => setMaritalStatus(maritalOptions[e.detail.value])}
            >
              <View className={classnames(styles.pickerBox, !maritalStatus && styles.placeholder)}>
                {maritalStatus || '请选择婚姻状况'}
              </View>
            </Picker>
          </View>

          <Button 
            className={classnames(styles.submitBtn, loading && styles.disabled)} 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? '正在为您定制题目...' : '开始答题'}
          </Button>
        </View>
      </View>
    </View>
  );
}