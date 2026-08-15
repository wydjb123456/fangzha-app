import Taro from '@tarojs/taro';

const API_URL = 'https://www.vivaapi.cn/v1/chat/completions';
const API_KEY = 'sk-Ewh2wxzVQBxtbYBgUkXZbAxBoklwd6P8q0bzPBWZodT7jyUL';

export interface AIResponse {
  choices: {
    message: {
      content: string;
      role: string;
    }
  }[];
}

export const aiService = {
  /**
   * 通用 AI 分析接口
   * @param systemPrompt 系统提示词，用于设定 AI 角色和任务
   * @param userContent 用户输入的内容，可以是纯文本，也可以是包含图片 base64 的数组
   */
  _requestAI: async (systemPrompt: string, userContent: any): Promise<string> => {
    try {
      // 记录请求参数，方便排查
      console.log('Sending request to AI API:', {
        url: API_URL,
        model: 'gpt-4o',
        // 不打印完整的 key 以防泄露
        auth: `Bearer ${API_KEY.substring(0, 5)}...`
      });

      const response = await Taro.request<any>({
        url: API_URL,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        data: {
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userContent
            }
          ],
          temperature: 0.7
        }
      });

      console.log('AI API Response:', response);

      if (response.statusCode === 200 && response.data?.choices?.length > 0) {
        return response.data.choices[0].message.content;
      } else {
        // 返回详细的错误信息
        const errMsg = response.data?.error?.message || response.data?.message || 'API 响应异常';
        throw new Error(`HTTP ${response.statusCode}: ${errMsg}`);
      }
    } catch (error: any) {
      console.error('AI 识别请求失败:', error);
      throw error;
    }
  },

  /**
   * 提交可疑文本给 AI 进行诈骗识别
   */
  detectScam: async (text: string): Promise<string> => {
    const prompt = '你是一个专业的反诈骗辅助 AI。请分析用户发来的信息，判断是否为诈骗，并给出理由和防范建议。尽量简洁明了。';
    return aiService._requestAI(prompt, text);
  },

  /**
   * 识别文案是否为 AI 生成
   */
  detectAIGeneratedText: async (text: string): Promise<string> => {
    const prompt = '你是一个专业的 AI 内容鉴别专家。请分析用户发来的文案内容，从语言风格、逻辑连贯性、重复性词汇特征等方面，判断这段文字是人类撰写还是 AI 生成的。请给出判断结论以及具体原因。';
    return aiService._requestAI(prompt, text);
  },

  /**
   * 识别图片是否为 AI 生成
   * 注意：这要求底层大模型支持视觉能力 (Vision)。
   */
  detectAIGeneratedImage: async (imageBase64: string, textContext: string = ''): Promise<string> => {
    const prompt = '你是一个专业的 AI 图像鉴别专家。请仔细观察用户上传的图片，从光影、纹理、边缘细节、不合理的逻辑（如多余的手指、奇怪的背景融合）等方面，判断这张图片是否为 AI 生成（如 Midjourney, Stable Diffusion 等生成）。请给出判断结论和具体的破绽分析。';
    
    // 按照 OpenAI Vision API 格式构造带有图片的内容数组
    const content = [
      {
        type: 'text',
        text: textContext ? `这是附带的文字说明：${textContext}\n请分析下面的图片是否为 AI 生成：` : '请分析下面的图片是否为 AI 生成：'
      },
      {
        type: 'image_url',
        image_url: {
          url: imageBase64 // 格式应该是 "data:image/jpeg;base64,..."
        }
      }
    ];

    return aiService._requestAI(prompt, content);
  },
  /**
   * 生成针对性的反诈测试题
   */
  generateTargetedQuiz: async (userInfo: any): Promise<any[]> => {
    const prompt = `你是一个专业的反诈骗辅助 AI。请根据用户的基本信息，生成 3 道定制化的反诈骗选择题。
要求：
1. 题目必须与该用户群体容易遇到的诈骗类型高度相关（如：老人容易遇保健品诈骗，年轻人遇刷单、游戏诈骗，单身可能遇交友诈骗等）。
2. 每道题提供 3-4 个选项。
3. 必须返回严格的 JSON 数组格式，不要包含任何 markdown 代码块标记，不要包含多余的文字说明。
4. 返回的数据结构示例：
[
  {
    "id": 1,
    "question": "问题内容",
    "options": ["选项A", "选项B", "选项C"],
    "answer": 0,
    "explanation": "答题解析内容"
  }
]`;
    const content = JSON.stringify(userInfo);
    const resultStr = await aiService._requestAI(prompt, content);
    try {
      const cleanStr = resultStr.replace(/```json\n?|```/g, '').trim();
      const result = JSON.parse(cleanStr);
      if (Array.isArray(result)) {
        return result;
      }
      return [];
    } catch(e) {
      console.error('Parse JSON failed', e);
      throw new Error('解析 AI 生成的题目失败');
    }
  }
};
