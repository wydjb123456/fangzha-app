import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { mockArticles } from '@/data/mock';
import styles from './index.module.scss';

export default function ArticleDetailPage() {
  const router = useRouter();
  const articleId = router.params.id;
  
  const [article, setArticle] = useState<any>(null);

  useEffect(() => {
    if (articleId) {
      const found = mockArticles.find(a => String(a.id) === String(articleId));
      if (found) {
        setArticle(found);
      }
    }
  }, [articleId]);

  const handleShare = () => {
    Taro.showToast({ title: '分享成功', icon: 'success' });
  };

  if (!article) {
    return (
      <View className={styles.articleDetailPage}>
        <View style={{ padding: '40rpx', textAlign: 'center', color: '#94a3b8' }}>文章加载中或不存在...</View>
      </View>
    );
  }

  return (
    <ScrollView className={styles.articleDetailPage} scrollY>
      <View className={styles.pageInner}>
        <Image className={styles.coverImage} src={article.image} mode="aspectFill" />
        
        <View className={styles.contentContainer}>
          <View className={styles.header}>
            <View className={styles.title}>{article.title}</View>
            <View className={styles.meta}>
              <View className={styles.metaLeft}>
                <Text className={styles.tag}>{article.category}</Text>
                <Text className={styles.date}>2023-10-24</Text>
              </View>
              <Text className={styles.views}>{article.views} 次阅读</Text>
            </View>
          </View>

          <View className={styles.body}>
            <Text className={styles.paragraph} userSelect>
              {article.content}
            </Text>
          </View>

          <View className={styles.footer}>
            <Button className={styles.shareBtn} onClick={handleShare}>
              分享给家人
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
