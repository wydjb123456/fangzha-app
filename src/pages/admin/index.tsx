import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Input, Button, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { questionBankService, BankQuestion } from '@/services/questionBankService';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  const [activeTab, setActiveTab] = useState<'activity' | 'bank' | 'stats'>('activity');

  // Activity states
  const [activityName, setActivityName] = useState('');
  const [activityDesc, setActivityDesc] = useState('');
  const [generatedQR, setGeneratedQR] = useState('');
  const [activities, setActivities] = useState<any[]>([]);

  // Question bank states
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [qQuestion, setQQuestion] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qAnswer, setQAnswer] = useState<number>(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qTags, setQTags] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      setQuestions(questionBankService.getQuestions());
      // 加载活动列表
      const savedActivities = Taro.getStorageSync('admin_activities') || [];
      setActivities(savedActivities);
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    if (password === 'admin123') {
      setIsAuthenticated(true);
      Taro.showToast({ title: '登录成功', icon: 'success' });
    } else {
      Taro.showToast({ title: '密码错误', icon: 'error' });
    }
  };

  const handleCreateActivity = () => {
    if (!activityName.trim()) {
      Taro.showToast({ title: '请输入活动名称', icon: 'none' });
      return;
    }
    const activityId = `act_${Date.now()}`;
    const newActivity = {
      id: activityId,
      name: activityName,
      desc: activityDesc,
      participants: Math.floor(Math.random() * 50), // 模拟初始参加人数
      time: new Date().toLocaleString()
    };
    
    const updatedActivities = [newActivity, ...activities];
    setActivities(updatedActivities);
    Taro.setStorageSync('admin_activities', updatedActivities);
    
    setGeneratedQR(activityId);
    Taro.showToast({ title: '创建成功', icon: 'success' });
  };

  const copyQR = () => {
    Taro.setClipboardData({
      data: generatedQR,
      success: () => {
        Taro.showToast({ title: '已复制活动ID，可用于模拟扫码', icon: 'none' });
      }
    });
  };

  const handleSaveQuestion = () => {
    if (!qQuestion.trim()) {
      Taro.showToast({ title: '请输入题目内容', icon: 'none' });
      return;
    }
    
    const validOptions = qOptions.filter(o => o.trim() !== '');
    if (validOptions.length < 2) {
      Taro.showToast({ title: '至少需要2个选项', icon: 'none' });
      return;
    }

    const tagsArr = qTags.split(/[,，\s]+/).filter(t => t.trim() !== '');

    const newQData = {
      question: qQuestion,
      options: validOptions,
      answer: qAnswer >= validOptions.length ? 0 : qAnswer,
      explanation: qExplanation,
      tags: tagsArr
    };

    if (editingId) {
      questionBankService.updateQuestion(editingId, newQData);
      Taro.showToast({ title: '更新成功', icon: 'success' });
    } else {
      questionBankService.addQuestion(newQData);
      Taro.showToast({ title: '添加成功', icon: 'success' });
    }

    setQuestions(questionBankService.getQuestions());
    resetForm();
  };

  const resetForm = () => {
    setEditingId(null);
    setQQuestion('');
    setQOptions(['', '', '', '']);
    setQAnswer(0);
    setQExplanation('');
    setQTags('');
  };

  const editQuestion = (q: BankQuestion) => {
    setEditingId(q.id);
    setQQuestion(q.question);
    const opts = [...q.options];
    while(opts.length < 4) opts.push('');
    setQOptions(opts.slice(0, 4));
    setQAnswer(q.answer);
    setQExplanation(q.explanation);
    setQTags(q.tags.join(', '));
  };

  const deleteQuestion = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除该题目吗？',
      success: (res) => {
        if (res.confirm) {
          questionBankService.deleteQuestion(id);
          setQuestions(questionBankService.getQuestions());
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  };

  const handleOptionChange = (index: number, val: string) => {
    const newOpts = [...qOptions];
    newOpts[index] = val;
    setQOptions(newOpts);
  };

  if (!isAuthenticated) {
    return (
      <View className={styles.adminPage}>
        <View className={styles.loginContainer}>
          <View className={styles.loginCard}>
            <Text className={styles.loginTitle}>管理员登录</Text>
            <Input 
              className={styles.loginInput} 
              password 
              placeholder="请输入管理员密码" 
              value={password}
              onInput={(e) => setPassword(e.detail.value)}
            />
            <Button className={styles.loginBtn} onClick={handleLogin}>登录</Button>
            <Text className={styles.loginTips}>默认密码：admin123</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.adminPage}>
      <View className={styles.container}>
        <View className={styles.header}>
          <Text className={styles.title}>管理中心</Text>
        </View>

        <View className={styles.tabs}>
          <View 
            className={classnames(styles.tab, activeTab === 'activity' && styles.active)}
            onClick={() => setActiveTab('activity')}
          >
            发布活动
          </View>
          <View 
            className={classnames(styles.tab, activeTab === 'stats' && styles.active)}
            onClick={() => setActiveTab('stats')}
          >
            活动数据
          </View>
          <View 
            className={classnames(styles.tab, activeTab === 'bank' && styles.active)}
            onClick={() => setActiveTab('bank')}
          >
            题库管理
          </View>
        </View>

        {activeTab === 'activity' && (
          <View>
            <View className={styles.formCard}>
              <View className={styles.formItem}>
                <Text className={styles.label}>活动名称</Text>
                <Input 
                  className={styles.input} 
                  placeholder="请输入反诈活动名称" 
                  value={activityName}
                  onInput={(e) => setActivityName(e.detail.value)}
                />
              </View>
              
              <View className={styles.formItem}>
                <Text className={styles.label}>活动描述</Text>
                <Textarea 
                  className={styles.textarea} 
                  placeholder="请输入活动详情描述..." 
                  value={activityDesc}
                  onInput={(e) => setActivityDesc(e.detail.value)}
                  maxlength={200}
                />
              </View>

              <Button className={styles.submitBtn} onClick={handleCreateActivity}>生成活动二维码</Button>
            </View>

            {generatedQR && (
              <View className={styles.qrCard}>
                <Text className={styles.qrTitle}>活动二维码</Text>
                <View className={styles.qrBox}>
                  <View className={styles.mockQr}>
                    <Text>模拟二维码</Text>
                    <Text style={{fontSize: '24rpx', marginTop: '10rpx', color: '#666'}}>{generatedQR}</Text>
                  </View>
                </View>
                <Button className={styles.copyBtn} onClick={copyQR}>复制活动 ID</Button>
                <Text className={styles.tips}>提示：在首页扫码处可模拟输入该活动ID进入</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'stats' && (
          <View className={styles.statsContainer}>
            <View className={styles.statsHeader}>
              <Text className={styles.statsTitle}>已发布的活动 ({activities.length})</Text>
            </View>
            {activities.length === 0 && (
              <View className={styles.emptyCard}>
                <Text>暂无发布的活动</Text>
              </View>
            )}
            {activities.map(act => (
              <View key={act.id} className={styles.activityStatCard}>
                <View className={styles.actInfo}>
                  <Text className={styles.actName}>{act.name}</Text>
                  <Text className={styles.actTime}>{act.time}</Text>
                </View>
                <View className={styles.actStats}>
                  <View className={styles.statBox}>
                    <Text className={styles.statValue}>{act.participants}</Text>
                    <Text className={styles.statLabel}>参加人数</Text>
                  </View>
                  <View className={styles.statBox}>
                    <Text className={styles.statValue}>{Math.floor(act.participants * 0.8)}</Text>
                    <Text className={styles.statLabel}>完成答题</Text>
                  </View>
                  <View className={styles.statBox}>
                    <Text className={styles.statValue}>{Math.floor(act.participants * 0.4)}</Text>
                    <Text className={styles.statLabel}>满分人数</Text>
                  </View>
                </View>
                <View className={styles.actActions}>
                  <Text className={styles.viewDetail}>查看明细</Text>
                  <Text className={styles.getQR} onClick={() => {
                    setActivityName(act.name);
                    setGeneratedQR(act.id);
                    setActiveTab('activity');
                  }}>获取二维码</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'bank' && (
          <View>
            <View className={styles.formCard}>
              <Text className={styles.formTitle}>{editingId ? '编辑题目' : '添加新题目'}</Text>
              
              <View className={styles.formItem}>
                <Text className={styles.label}>题目内容</Text>
                <Textarea 
                  className={styles.textarea} 
                  placeholder="请输入题目内容" 
                  value={qQuestion}
                  onInput={(e) => setQQuestion(e.detail.value)}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.label}>选项设置 (勾选作为正确答案)</Text>
                {qOptions.map((opt, idx) => (
                  <View key={idx} className={styles.optionRow}>
                    <View 
                      className={classnames(styles.radioBtn, qAnswer === idx && styles.radioActive)}
                      onClick={() => setQAnswer(idx)}
                    />
                    <Input 
                      className={styles.input} 
                      placeholder={`选项 ${idx + 1}`} 
                      value={opt}
                      onInput={(e) => handleOptionChange(idx, e.detail.value)}
                    />
                  </View>
                ))}
              </View>

              <View className={styles.formItem}>
                <Text className={styles.label}>答案解析</Text>
                <Textarea 
                  className={styles.textarea} 
                  placeholder="请输入答案解析" 
                  value={qExplanation}
                  onInput={(e) => setQExplanation(e.detail.value)}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.label}>目标人群标签 (用逗号分隔)</Text>
                <Input 
                  className={styles.input} 
                  placeholder="例如: 老人, 单身, 学生, 刷单" 
                  value={qTags}
                  onInput={(e) => setQTags(e.detail.value)}
                />
              </View>

              <View className={styles.btnGroup}>
                <Button className={styles.submitBtn} onClick={handleSaveQuestion}>
                  {editingId ? '保存修改' : '添加题目'}
                </Button>
                {editingId && (
                  <Button className={styles.cancelBtn} onClick={resetForm}>取消</Button>
                )}
              </View>
            </View>

            <View className={styles.listCard}>
              <Text className={styles.listTitle}>题库列表 ({questions.length})</Text>
              {questions.length === 0 && (
                <Text className={styles.emptyTips}>题库暂无题目</Text>
              )}
              {questions.map((q, index) => (
                <View key={q.id} className={styles.qItem}>
                  <View className={styles.qHeader}>
                    <Text className={styles.qTitle}>{index + 1}. {q.question}</Text>
                  </View>
                  <View className={styles.qTags}>
                    {q.tags.map((t, i) => <Text key={i} className={styles.tag}>{t}</Text>)}
                  </View>
                  <View className={styles.qActions}>
                    <Text className={styles.editBtn} onClick={() => editQuestion(q)}>编辑</Text>
                    <Text className={styles.delBtn} onClick={() => deleteQuestion(q.id)}>删除</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}