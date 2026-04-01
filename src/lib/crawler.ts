import * as cheerio from 'cheerio';

export interface Article {
  title: string;
  author: string;
  time: string;
  url: string;
}

export async function searchWeixin(keyword: string): Promise<Article[]> {
  const results: Article[] = [];
  const baseUrl = 'https://weixin.sogou.com/weixin';
  
  // 搜狗分页：page=1,2,3... 每页10条
  const maxPages = 10;
  
  // 限制并发数，避免被封
  const concurrency = 3;
  
  for (let i = 0; i < maxPages; i += concurrency) {
    const batch = Array.from(
      { length: Math.min(concurrency, maxPages - i) }, 
      (_, j) => i + j + 1
    );
    
    const pageResults = await Promise.all(
      batch.map(page => fetchPage(baseUrl, keyword, page))
    );
    
    for (const articles of pageResults) {
      results.push(...articles);
    }
    
    // 页面间加延迟
    if (i + concurrency < maxPages) {
      await sleep(800);
    }
  }
  
  return results;
}

async function fetchPage(baseUrl: string, keyword: string, page: number): Promise<Article[]> {
  const params = new URLSearchParams({
    type: '2',
    query: keyword,
    page: page.toString(),
  });
  
  const url = `${baseUrl}?${params.toString()}`;
  
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      'Referer': 'https://weixin.sogou.com/',
    },
  });
  
  if (!response.ok) {
    console.error(`Page ${page} failed: ${response.status}`);
    return [];
  }
  
  const html = await response.text();
  return parsePage(html);
}

function parsePage(html: string): Article[] {
  const $ = cheerio.load(html);
  const articles: Article[] = [];
  
  // 搜狗微信搜索结果选择器
  $('.news-list li').each((_, el) => {
    const $el = $(el);
    
    // 标题在 h3 a 或者 .txt h3 里
    const titleEl = $el.find('h3 a').first() || $el.find('.txt h3').first();
    const title = titleEl.text().trim();
    
    // 来源公号
    const author = $el.find('.account').first().text().trim() 
      || $el.find('.s-p').first().text().trim()
      || '';
    
    // 发布时间
    const time = $el.find('.s2').first().text().trim() 
      || $el.find('.time').first().text().trim()
      || '';
    
    // 文章链接
    const url = $el.find('h3 a').first().attr('href') || '';
    const fullUrl = url.startsWith('http') ? url : `https://weixin.sogou.com${url}`;
    
    if (title) {
      articles.push({ title, author, time, url: fullUrl });
    }
  });
  
  return articles;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
