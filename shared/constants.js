// shared/constants.js — 前后端共享常量

export const NOTE_TYPE = {
  NORMAL: 'normal',
  VIDEO: 'video'
};

export const TASK_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

export const TASK_TYPE = {
  MANUAL: 'manual',
  SCHEDULED: 'scheduled'
};

export const AUTH_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired'
};

export const REWRITE_STYLES = [
  { value: 'casual', label: '口语化', prompt: '用轻松活泼、接地气的口语化风格改写，加入emoji和语气词' },
  { value: 'professional', label: '专业', prompt: '用专业、严谨的风格改写，注重逻辑性和信息密度' },
  { value: 'seeding', label: '种草', prompt: '用种草推荐风格改写，突出产品亮点和使用体验，激发购买欲' },
  { value: 'knowledge', label: '干货', prompt: '用干货分享风格改写，条理清晰，突出实用价值和可操作性' }
];

export const DEFAULT_FILTERS = {
  minLikes: '',
  maxLikes: '',
  minShares: '',
  maxShares: '',
  minComments: '',
  maxComments: '',
  dateFrom: '',
  dateTo: ''
};

export const SORT_OPTIONS = [
  { value: 'like_count DESC', label: '点赞数（高→低）' },
  { value: 'like_count ASC', label: '点赞数（低→高）' },
  { value: 'collect_count DESC', label: '收藏数（高→低）' },
  { value: 'comment_count DESC', label: '评论数（高→低）' },
  { value: 'share_count DESC', label: '分享数（高→低）' },
  { value: 'publish_time DESC', label: '发布时间（新→旧）' },
  { value: 'publish_time ASC', label: '发布时间（旧→新）' },
  { value: 'collected_at DESC', label: '采集时间（新→旧）' }
];

export const EXPORT_FIELDS = [
  { key: 'title', label: '标题' },
  { key: 'content', label: '正文' },
  { key: 'author_name', label: '作者' },
  { key: 'like_count', label: '点赞数' },
  { key: 'collect_count', label: '收藏数' },
  { key: 'comment_count', label: '评论数' },
  { key: 'share_count', label: '分享数' },
  { key: 'publish_time', label: '发布时间' },
  { key: 'collected_at', label: '采集时间' },
  { key: 'note_url', label: '笔记链接' },
  { key: 'tags', label: '标签' },
  { key: 'note_type', label: '类型' }
];
