import { APIRequestContext, APIResponse } from '@playwright/test';
import { ENV } from '@utils/env';

export interface CreatePostPayload {
  title: string;
  body: string;
  userId: number;
}

/**
 * Typed API client wrapping Playwright's APIRequestContext for REST endpoint tests.
 */
export class PostsApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string = ENV.apiBaseUrl) {
    this.request = request;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async getPost(postId: number): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/posts/${postId}`);
  }

  async createPost(payload: CreatePostPayload): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/posts`, { data: payload });
  }

  async deletePost(postId: number): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}/posts/${postId}`);
  }
}
