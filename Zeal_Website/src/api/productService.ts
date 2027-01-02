import { request, API_BASE } from './apiClient';
import type { IProduct, IProductsResponse, ICategory, IProductReviewsResponse, IProductReview } from '../types';

export interface IProductFilterParams {
  category?: string;
  dosageForm?: string;
  search?: string;
  letter?: string;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  startDate?: string;
  endDate?: string;
}

import { ALL_19_CATEGORIES, categoryService } from './categoryService';

export const fallbackCategories: ICategory[] = ALL_19_CATEGORIES;

export const fallbackProducts: IProduct[] = [];

export const productService = {
  async getCategories(): Promise<ICategory[]> {
    return categoryService.getCategories();
  },

  async getProducts(params: IProductFilterParams = {}): Promise<IProductsResponse> {
    try {
      const query = new URLSearchParams();
      if (params.category) query.append('category', params.category);
      if (params.dosageForm) query.append('dosageForm', params.dosageForm);
      if (params.search) query.append('search', params.search);
      if (params.letter) query.append('letter', params.letter);
      if (params.isFeatured !== undefined) query.append('isFeatured', String(params.isFeatured));
      if (params.page) query.append('page', String(params.page));
      if (params.limit) query.append('limit', String(params.limit));
      if (params.sort) query.append('sort', params.sort);
      if (params.startDate) query.append('startDate', params.startDate);
      if (params.endDate) query.append('endDate', params.endDate);

      const qs = query.toString();
      const res = await request<any>(`/products${qs ? `?${qs}` : ''}`);
      const anyRes = res as any;
      return (anyRes?.data?.products ? anyRes.data : (anyRes?.products ? anyRes : anyRes?.data)) as IProductsResponse;
    } catch {
      return {
        products: [],
        total: 0,
        page: 1,
        limit: params.limit || 20,
        totalPages: 0,
      };
    }
  },

  async getProductBySlug(slug: string): Promise<IProduct | null> {
    try {
      const res = await request<any>(`/products/${slug}`);
      const prod = res?.data?.product ?? res?.data ?? res;
      if (prod && (prod._id || prod.name)) {
        return prod as IProduct;
      }
      return null;
    } catch {
      return null;
    }
  },

  async adminGetProductById(idOrSlug: string): Promise<IProduct | null> {
    return this.getProductBySlug(idOrSlug);
  },

  async adminToggleStatus(id: string): Promise<any> {
    const res = await request(`/products/${id}/toggle-status`, {
      method: 'PATCH',
    });
    return res.data;
  },

  async getRelatedProducts(slugOrId: string, limit: number = 5): Promise<IProduct[]> {
    try {
      const res = await request<any>(`/products/related/${slugOrId}?limit=${limit}`);
      if (Array.isArray(res.data)) return res.data;
      if (res.data && Array.isArray(res.data.data)) return res.data.data;
      return [];
    } catch {
      return [];
    }
  },

  getVisualAidUrl(slugOrId: string): string {
    return `${API_BASE}/products/${slugOrId}/visual-aid?t=${Date.now()}`;
  },

  async downloadCatalogPdf(): Promise<void> {
    const token = localStorage.getItem('zeal_token');
    const url = `${API_BASE}/products/export/catalog-pdf${token ? `?token=${encodeURIComponent(token)}` : ''}`;
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to download catalog PDF' }));
      throw new Error(err.message || 'Failed to download catalog PDF. Please try again.');
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `Zeal_Pharmacure_Product_Catalog_${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },

  async getProductReviews(
    slugOrId: string,
    params: { page?: number; limit?: number; rating?: number } = {}
  ): Promise<IProductReviewsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.rating) query.append('rating', String(params.rating));
    const qs = query.toString();
    const res = await request<IProductReviewsResponse>(`/products/${slugOrId}/reviews${qs ? `?${qs}` : ''}`);
    return (
      res.data || {
        reviews: [],
        total: 0,
        averageRating: 0,
        totalReviews: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        page: 1,
        limit: params.limit || 6,
        totalPages: 0,
      }
    );
  },

  async submitReview(
    slugOrId: string,
    payload: {
      reviewerName: string;
      reviewerRole?: string;
      reviewerDesignation?: string;
      rating: number;
      title?: string;
      comment: string;
      city?: string;
      state?: string;
    }
  ): Promise<{
    review: IProductReview;
    averageRating: number;
    totalReviews: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  }> {
    const res = await request<any>(`/products/${slugOrId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({
        reviewerName: payload.reviewerName,
        reviewerRole: payload.reviewerRole,
        reviewerDesignation: payload.reviewerDesignation,
        rating: payload.rating,
        title: payload.title,
        comment: payload.comment,
        city: payload.city,
        state: payload.state,
        source: 'WEBSITE',
      }),
    });
    return res.data;
  },

  // Admin Operations
  async adminCreateProduct(payload: any): Promise<IProduct> {
    const res = await request<IProduct>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async adminUpdateProduct(id: string, payload: any): Promise<IProduct> {
    const res = await request<IProduct>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async adminDeleteProduct(id: string): Promise<void> {
    await request(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};
