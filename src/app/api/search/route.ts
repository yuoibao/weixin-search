import { NextRequest, NextResponse } from 'next/server';
import { searchWeixin } from '@/lib/crawler';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const keyword = searchParams.get('keyword');
  
  if (!keyword) {
    return NextResponse.json({ error: '关键词不能为空' }, { status: 400 });
  }
  
  try {
    const articles = await searchWeixin(keyword);
    return NextResponse.json({ 
      success: true, 
      keyword,
      count: articles.length,
      articles 
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: '搜索失败，请稍后重试' },
      { status: 500 }
    );
  }
}
