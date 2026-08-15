import { aiService } from './aiService';
import { questionBankService } from './questionBankService';

export interface DynamicQuestion {
  id: number;
  question: string;
  options: string[];
  isLast?: boolean; // 是否是最后一题
  explanation?: string; // 最后一题时的防骗解析
  answer?: number; // 针对 AI 生成的题目，记录正确答案
}

// 模拟后端的动态题库树形结构
// 根据用户的选择，给出不同的下一题
const dynamicQuizTree: Record<string, any> = {
  q1: {
    id: 1,
    question: '你收到一条短信，说你涉嫌洗钱，要求配合调查。你打算怎么做？',
    options: ['立马拨打短信上的电话核实', '不予理睬并删除短信', '添加对方提供的微信进行沟通'],
    next: {
      0: 'q2_danger', // 选第一个选项，进入高危分支
      1: 'q2_safe',   // 选第二个选项，进入安全分支
      2: 'q2_danger', // 选第三个选项，进入高危分支
    }
  },
  q2_danger: {
    id: 2,
    question: '对方在电话/微信中出示了“逮捕令”，并要求你将资金转移到“安全账户”进行清查。此时你会？',
    options: ['为了自证清白，马上转账', '半信半疑，先转一部分看看', '意识到是诈骗，立刻挂断并报警'],
    next: {
      0: 'q3_end_scammed',
      1: 'q3_end_scammed',
      2: 'q3_end_safe',
    }
  },
  q2_safe: {
    id: 3,
    question: '虽然你删除了短信，但过了一会儿，自称是“本地公安局”的电话打来，准确报出了你的名字和身份证号，要求你配合。你会？',
    options: ['对方信息准确，应该是真的，配合调查', '依然怀疑，要求去当地派出所当面核实', '直接挂断，这肯定还是诈骗套路'],
    next: {
      0: 'q2_danger',
      1: 'q3_end_safe',
      2: 'q3_end_safe',
    }
  },
  q3_end_scammed: {
    id: 4,
    question: '很遗憾，你的资金已经被骗走。警方提示：',
    options: ['完成答题'],
    isLast: true,
    explanation: '公检法机关绝不会通过电话、网络办案，更不存在所谓的“安全账户”。凡是要求转账汇款的“公检法”，都是诈骗！'
  },
  q3_end_safe: {
    id: 5,
    question: '恭喜你！成功识破了骗局，保住了自己的财产！警方提示：',
    options: ['完成答题'],
    isLast: true,
    explanation: '你的防骗意识很强！记住：公检法不会在电话里要求你转账。遇到此类情况，拨打110或96110进行核实是最正确的做法。'
  }
};

// 模拟后端会话存储
const sessions: Record<string, { currentQuestionId: string | number, history: any[], questions?: any[] }> = {};

export const quizService = {
  // 创建定制化的答题会话
  createTargetedSession: async (userInfo: any): Promise<string> => {
    const sessionId = `target_${Date.now()}`;
    sessions[sessionId] = { currentQuestionId: 0, history: [], questions: [] };
    
    try {
      // 1. 尝试从本地题库匹配
      const bankQuestions = questionBankService.getMatchedQuestions(userInfo, 3);
      if (bankQuestions.length >= 3) {
        sessions[sessionId].questions = bankQuestions.map(q => ({
          ...q,
          // 适配 DynamicQuestion 格式
          id: typeof q.id === 'string' ? parseInt(q.id.replace('qb_', '')) || Date.now() : q.id
        }));
        return sessionId;
      }

      // 2. 如果题库不足，调用 AI 生成
      const aiQuestions = await aiService.generateTargetedQuiz(userInfo);
      if (aiQuestions && aiQuestions.length > 0) {
        sessions[sessionId].questions = aiQuestions;
        return sessionId;
      }
    } catch(e) {
      console.error('Failed to generate targeted quiz', e);
    }
    
    // 如果生成失败，退回到默认的树形答题会话
    return `default_${Date.now()}`; 
  },

  // 模拟加入扫码答题会话
  joinSession: async (sessionId: string): Promise<DynamicQuestion> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 如果是定制化题目 (由 AI 或标签匹配生成)
        if (sessionId.startsWith('target_')) {
          const session = sessions[sessionId];
          if (!session || !session.questions || session.questions.length === 0) {
            reject(new Error('会话不存在或无题目'));
            return;
          }
          const q = session.questions[0];
          resolve({
            id: q.id,
            question: q.question,
            options: q.options,
            isLast: session.questions.length === 1,
            explanation: session.questions.length === 1 ? q.explanation : undefined,
            answer: q.answer
          });
          return;
        }

        // 如果是活动 ID (act_xxx)，尝试进行智能推荐
        if (sessionId.startsWith('act_')) {
          const savedActivities = Taro.getStorageSync('admin_activities') || [];
          const activity = savedActivities.find(a => a.id === sessionId);
          
          // 提取活动名称和描述中的关键词作为标签
          const tags = [];
          if (activity) {
            const keywords = ['老人', '学生', '单身', '刷单', '贷款', '投资', '兼职'];
            keywords.forEach(k => {
              if (activity.name.includes(k) || activity.desc.includes(k)) {
                tags.push(k);
              }
            });
          }

          // 根据活动标签推荐题目
          const bankQuestions = questionBankService.getMatchedQuestions({ tags }, 5);
          if (bankQuestions.length > 0) {
            sessions[sessionId] = { 
              currentQuestionId: 0, 
              history: [], 
              questions: bankQuestions.map(q => ({
                ...q,
                id: typeof q.id === 'string' ? parseInt(q.id.replace('qb_', '')) || Date.now() : q.id
              }))
            };
            const q = sessions[sessionId].questions![0];
            resolve({
              id: q.id,
              question: q.question,
              options: q.options,
              isLast: sessions[sessionId].questions!.length === 1,
              explanation: sessions[sessionId].questions!.length === 1 ? q.explanation : undefined,
              answer: q.answer
            });
            return;
          }
        }

        // 初始化默认会话，默认从 q1 开始
        sessions[sessionId] = { currentQuestionId: 'q1', history: [] };
        const q = dynamicQuizTree['q1'];
        resolve({
          id: q.id,
          question: q.question,
          options: q.options,
          isLast: q.isLast,
          explanation: q.explanation
        });
      }, 500); // 模拟网络延迟
    });
  },

  // 模拟提交答案并获取下一题
  submitAnswer: async (sessionId: string, questionId: number, selectedIndex: number): Promise<DynamicQuestion> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const session = sessions[sessionId];
        if (!session) {
          reject(new Error('会话不存在'));
          return;
        }

        // 记录答题情况
        session.history.push({ questionId, selectedIndex });
        console.log(`[Backend Mock] 收到会话 ${sessionId} 提交: 题目${questionId} 选择了 ${selectedIndex}`);

        // 处理活动参与人数统计 (模拟)
        if (sessionId.startsWith('act_') && session.history.length === 1) {
          const savedActivities = Taro.getStorageSync('admin_activities') || [];
          const index = savedActivities.findIndex(a => a.id === sessionId);
          if (index > -1) {
            savedActivities[index].participants += 1;
            Taro.setStorageSync('admin_activities', savedActivities);
          }
        }

        // 处理定制化题目或活动推荐题目 (线性流程)
        if (sessionId.startsWith('target_') || sessionId.startsWith('act_')) {
          let currentIndex = session.currentQuestionId as number;
          currentIndex++;
          session.currentQuestionId = currentIndex;

          if (session.questions && currentIndex < session.questions.length) {
            const nextQ = session.questions[currentIndex];
            const isLast = currentIndex === session.questions.length - 1;
            resolve({
              id: nextQ.id,
              question: nextQ.question,
              options: nextQ.options,
              isLast: isLast,
              explanation: isLast ? nextQ.explanation : undefined,
              answer: nextQ.answer
            });
          } else {
            resolve({
              id: -1,
              question: '答题已结束',
              options: ['返回首页'],
              isLast: true,
              explanation: '答题数据已同步至云端。感谢参与反诈学习！'
            });
          }
          return;
        }

        // 处理默认题目 (树形流程)
        const currentQNodeId = session.currentQuestionId as string;
        const currentQ = dynamicQuizTree[currentQNodeId];
        
        // 根据用户的选择获取下一题的 ID
        let nextQNodeId = currentQ.next ? currentQ.next[selectedIndex] : null;
        
        if (!nextQNodeId) {
          // 如果没有下一题，或者出现了异常情况，直接返回结束
          resolve({
            id: -1,
            question: '答题已结束',
            options: ['返回首页'],
            isLast: true,
            explanation: '答题数据已同步至云端。'
          });
          return;
        }

        session.currentQuestionId = nextQNodeId;
        const nextQ = dynamicQuizTree[nextQNodeId];

        resolve({
          id: nextQ.id,
          question: nextQ.question,
          options: nextQ.options,
          isLast: nextQ.isLast,
          explanation: nextQ.explanation
        });
      }, 500);
    });
  }
};
