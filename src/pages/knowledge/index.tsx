import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { mockArticles } from '@/data/mock';
import styles from './index.module.scss';

const categories = ['全部', '案例分析', '防骗指南', '投资诈骗', '情感诈骗', '短信诈骗', '电商诈骗'];

export default function KnowledgePage() {
  const [activeCategory, setActiveCategory] = useState('全部');
  const [searchKeyword, setSearchKeyword] = useState('');

  const filteredArticles = useMemo(() => {
    let result = mockArticles;
    
    if (activeCategory !== '全部') {
      result = result.filter(a => a.category === activeCategory);
    }
    
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(a => 
        a.title.toLowerCase().includes(keyword) || 
        (a.content && a.content.toLowerCase().includes(keyword))
      );
    }
    
    return result;
  }, [activeCategory, searchKeyword]);

  const handleArticleClick = useCallback((article: any) => {
    Taro.navigateTo({
      url: `/pages/article-detail/index?id=${article.id}`
    });
  }, []);

  return (
    <ScrollView className={styles.knowledgePage} scrollY>
      <View className={styles.pageInner}>
        <View className={styles.bgDecoration}>
          <View className={styles.glowTop} />
        </View>

        <View className={styles.container}>
          <View className={styles.header}>
            <Text className={styles.title}>防骗知识库</Text>
          </View>

          <View className={styles.searchBar}>
            <View className={styles.searchIcon}>🔍</View>
            <Input 
              className={styles.searchInput} 
              placeholder="搜索防骗案例、知识..." 
              value={searchKeyword}
              onInput={(e) => setSearchKeyword(e.detail.value)}
            />
            {searchKeyword && (
              <View className={styles.clearIcon} onClick={() => setSearchKeyword('')}>✕</View>
            )}
          </View>

          <ScrollView scrollX className={styles.categoryList} showScrollbar={false} enableFlex>
            {categories.map(cat => (
              <View 
                key={cat} 
                className={classnames(styles.categoryItem, activeCategory === cat && styles.active)}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </View>
            ))}
          </ScrollView>

          <View className={styles.articleList}>
            {filteredArticles.map(article => (
              <View key={article.id} className={styles.articleCard} onClick={() => handleArticleClick(article)}>
                <Image className={styles.articleImage} src={article.image} mode="aspectFill" />
                <View className={styles.articleInfo}>
                  <View className={styles.articleTitle}>{article.title}</View>
                  <View className={styles.articleDesc}>{article.content}</View>
                  <View className={styles.articleMeta}>
                    <Text className={styles.categoryTag}>{article.category}</Text>
                    <Text className={styles.views}>{article.views} 浏览</Text>
                  </View>
                </View>
              </View>
            ))}
            {filteredArticles.length === 0 && (
              <View className={styles.emptyState}>
                <Text>暂无相关内容</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
