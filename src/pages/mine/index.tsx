import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';

export default function MinePage() {
  const handleMenuClick = (title: string) => {
    if (title === '发布活动(管理)') {
      Taro.navigateTo({ url: '/pages/admin/index' });
      return;
    }
    Taro.showToast({
      title: `${title}功能开发中`,
      icon: 'none'
    });
  };

  return (
    <ScrollView className={styles.minePage} scrollY>
      <View className={styles.pageInner}>
        <View className={styles.container}>
          <View className={styles.userInfo}>
            <View className={styles.glowBg} />
            <Image className={styles.avatar} src="https://picsum.photos/id/64/200/200" mode="aspectFill" />
            <View className={styles.userDetail}>
              <View className={styles.username}>反诈先锋_89757</View>
              <View className={styles.userLevel}>
                <Text className={styles.levelDot} />
                LV.3 护航卫士
              </View>
            </View>
          </View>

          <View className={styles.statsCard}>
            <View className={styles.statItem}>
              <Text className={styles.statNum}>12</Text>
              <Text className={styles.statLabel}>学习天数</Text>
            </View>
            <View className={styles.statDivider} />
            <View className={styles.statItem}>
              <Text className={styles.statNum}>85</Text>
              <Text className={styles.statLabel}>答题积分</Text>
            </View>
            <View className={styles.statDivider} />
            <View className={styles.statItem}>
              <Text className={styles.statNum}>3</Text>
              <Text className={styles.statLabel}>我的举报</Text>
            </View>
          </View>

          <View className={styles.menuList}>
            <View className={styles.menuItem} onClick={() => handleMenuClick('学习记录')}>
              <View className={styles.menuLeft}>
                <View className={classnames(styles.menuIconWrapper, styles.bgBlue)}>
                  <Text className={styles.menuIcon}>📖</Text>
                </View>
                <Text className={styles.menuText}>学习记录</Text>
              </View>
              <Text className={styles.menuArrow}>&gt;</Text>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('我的收藏')}>
              <View className={styles.menuLeft}>
                <View className={classnames(styles.menuIconWrapper, styles.bgYellow)}>
                  <Text className={styles.menuIcon}>⭐</Text>
                </View>
                <Text className={styles.menuText}>我的收藏</Text>
              </View>
              <Text className={styles.menuArrow}>&gt;</Text>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('实名认证')}>
              <View className={styles.menuLeft}>
                <View className={classnames(styles.menuIconWrapper, styles.bgGreen)}>
                  <Text className={styles.menuIcon}>👤</Text>
                </View>
                <Text className={styles.menuText}>实名认证</Text>
              </View>
              <Text className={styles.menuArrow}>&gt;</Text>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('设置')}>
              <View className={styles.menuLeft}>
                <View className={classnames(styles.menuIconWrapper, styles.bgGray)}>
                  <Text className={styles.menuIcon}>⚙️</Text>
                </View>
                <Text className={styles.menuText}>设置</Text>
              </View>
              <Text className={styles.menuArrow}>&gt;</Text>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('发布活动(管理)')}>
              <View className={styles.menuLeft}>
                <View className={classnames(styles.menuIconWrapper, styles.bgPurple)}>
                  <Text className={styles.menuIcon}>👑</Text>
                </View>
                <Text className={styles.menuText}>发布活动(管理)</Text>
              </View>
              <Text className={styles.menuArrow}>&gt;</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
