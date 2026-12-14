import { NextResponse } from 'next/server';
import { z } from 'zod';
import { formatMinutesToTimeDisplay } from '~/lib/helpers/ui/minutes-to-timeOfDay';

import { callOpenRouter, cleanJSON, parseProductFilter } from '~/lib/integrations/ai/chat';

import { PRODUCT_FILTER_SYSTEM_PROMPT } from '~/lib/integrations/ai/prompts/product-filter.prompt';
import { toNumber } from '~/lib/utils/number';

import { db } from '~/server/db';
import { ProductSearchParam, productSearchParamSchema } from '~/server/modules/product';
import { listProductService } from '~/server/modules/product/product.service';
import { RestaurantDetail } from '~/shared';
import { api } from '~/trpc/server';

export const runtime = 'nodejs';

const PRODUCT_LIMIT = 4;

const DEFAULT_REPLY = 'Em chưa hiểu rõ ý anh/chị, mình hỏi lại giúp em nhé.';

const DEFAULT_ERROR_REPLY = 'Chatbox đang bận. Anh/chị thử lại sau nhé.';

const answerSchema = z.object({
  reply: z.string().default(DEFAULT_REPLY),
  productIds: z.array(z.string()).default([]),
  showMoreUrl: z.string().nullable().default(null)
});

function removeEmptyValues<T extends Record<string, any>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([, value]) => {
        if (value === undefined || value === null) return false;

        if (typeof value === 'string' && !value.trim()) return false;

        if (Array.isArray(value) && value.length === 0) return false;

        if (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) return false;

        return true;
      })
      .map(([key, value]) => [
        key,
        typeof value === 'object' && value !== null && !Array.isArray(value) ? removeEmptyValues(value) : value
      ])
  ) as T;
}

function normalizeFilter(input: unknown): ProductSearchParam {
  const parsed = productSearchParamSchema.safeParse(input);

  if (!parsed.success) {
    return {
      sort: [],
      page: 0,
      limit: 0,
      view: 'option',
      status: 'active',
      'nguyen-lieu': []
    };
  }

  return removeEmptyValues(parsed.data);
}

async function generateProductFilter(message: string): Promise<ProductSearchParam> {
  try {
    const localResult = parseProductFilter(message);

    const localFilter = normalizeFilter(localResult);

    if (Object.keys(localFilter).length > 0) {
      return localFilter;
    }
  } catch (error) {
    console.warn('[ProductFilter] Local parser failed:', error);
  }

  try {
    const response = await callOpenRouter(
      `${PRODUCT_FILTER_SYSTEM_PROMPT}
        USER REQUEST:
        <user_message>
        ${message}
        </user_message>`
    );

    const content = response.choices?.[0]?.message?.content || '{}';

    const parsedJSON = JSON.parse(cleanJSON(content));

    return normalizeFilter(parsedJSON);
  } catch (error) {
    console.error('[ProductFilter] AI parser failed:', error);

    return {
      sort: [],
      page: 0,
      limit: 0,
      view: 'option',
      status: 'active',
      'nguyen-lieu': []
    };
  }
}

function getShowMoreUrl(baseUrl: string, filter: ProductSearchParam): string | null {
  const type = filter?.loai;

  const typeUrls: Record<string, string> = {
    'san-pham-moi': 'san-pham-moi',
    'san-pham-giam-gia': 'san-pham-giam-gia',
    'san-pham-hot': 'san-pham-hot',
    'san-pham-ban-chay': 'san-pham-ban-chay'
  };

  if (type) {
    return `${baseUrl}/thuc-don?loai=${typeUrls[type]}`;
  }

  if (filter.isAll) {
    return `${baseUrl}/thuc-don`;
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const messages = Array.isArray(body.messages) ? body.messages : [];

    const lastUserMessage = [...messages].reverse().find(message => message?.role === 'user')?.content;

    if (typeof lastUserMessage !== 'string' || !lastUserMessage.trim()) {
      return NextResponse.json(
        {
          reply: DEFAULT_REPLY,
          productIds: [],
          showMoreUrl: null,
          products: []
        },
        { status: 400 }
      );
    }

    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL_DEPLOY || '').replace(
      /\/$/,
      ''
    );

    const keywords = await generateProductFilter(lastUserMessage);

    const restaurant = (await api.Restaurant.getRestaurantInfo({ view: 'detail' })) as RestaurantDetail;

    const today = new Date().getDay();

    const todayOpeningHour = restaurant?.openingHours?.find(item => item.dayOfWeek == today);

    const restaurantInfo = {
      name: restaurant?.name || 'Phụng Food',
      address: restaurant?.address || 'Đang cập nhật',
      phone: restaurant?.phone || 'Đang cập nhật',
      email: restaurant?.email || 'Đang cập nhật',
      openTime: formatMinutesToTimeDisplay(todayOpeningHour?.openTime) || 'Đang cập nhật',
      closeTime: formatMinutesToTimeDisplay(todayOpeningHour?.closeTime) || 'Đang cập nhật'
    };

    const productsResult = await listProductService(db, {
      ...keywords,
      page: 1,
      limit: PRODUCT_LIMIT
    });

    const products = (productsResult?.items || []).map(product => ({
      id: product.id,
      name: product.name,
      tag: product.tag,
      price: product.price,
      discount: product.discount,
      finalPrice: product.discount ? toNumber(product.price, 0) - toNumber(product.discount, 0) : product.price,
      thumbnailUrl: product.thumbnailUrl,
      url: `${baseUrl}/san-pham/${product.tag}`
    }));

    const history = messages.slice(-10).map((message: any) => ({
      role: message.role,
      content: message.content
    }));

    const answerPrompt = `
                          You are a professional sales assistant for Phụng Food.

                          The store operates online only.

                          ## CUSTOMER MESSAGE
                          ${lastUserMessage}

                          ## CONVERSATION HISTORY
                          ${JSON.stringify(history)}

                          ## RESTAURANT INFORMATION
                          ${JSON.stringify(restaurantInfo)}

                          ## FILTER APPLIED
                          ${JSON.stringify(keywords)}

                          ## AVAILABLE PRODUCTS
                          ${JSON.stringify(products)}

                          ## RESPONSE RULES

                          - Always reply in Vietnamese.
                          - Be friendly, natural and concise.
                          - Use only the supplied product information.
                          - Never invent product names, prices, discounts or URLs.
                          - If matching products exist, recommend relevant products.
                          - If no matching products exist, politely explain that no suitable products were found.
                          - For restaurant questions, use the supplied restaurant information.
                          - Do not return HTML.
                          - Do not use Markdown.

                          ## OUTPUT FORMAT

                          Return valid JSON only:

                          {
                            "reply": "Customer-facing response",
                            "productIds": [],
                            "showMoreUrl": null
                          }

                          ## PRODUCT IDS

                          - Only use IDs from AVAILABLE PRODUCTS.
                          - Return IDs of products relevant to the customer's request.
                          - If no product card is needed, return an empty array.

                          ## SHOW MORE URL

                          Use only these URLs:

                          ${baseUrl}/thuc-don
                          ${baseUrl}/thuc-don?loai=san-pham-moi
                          ${baseUrl}/thuc-don?loai=san-pham-giam-gia
                          ${baseUrl}/thuc-don?loai=san-pham-hot
                          ${baseUrl}/thuc-don?loai=san-pham-ban-chay

                          Choose the appropriate URL based on the customer's intent.
                          If no additional browsing is needed, return null.

                          Never generate other URLs.
`;

    const response = await callOpenRouter(answerPrompt);

    const content = response.choices?.[0]?.message?.content || '{}';

    const rawAnswer = JSON.parse(cleanJSON(content));

    const validatedAnswer = answerSchema.safeParse(rawAnswer);

    const answer = validatedAnswer.success
      ? validatedAnswer.data
      : {
          reply: DEFAULT_REPLY,
          productIds: [],
          showMoreUrl: null
        };

    const availableIds = new Set(products.map(product => product.id));

    const productIds = [...new Set(answer.productIds.filter(id => availableIds.has(id)))];

    return NextResponse.json({
      reply: answer.reply || DEFAULT_REPLY,
      productIds,
      showMoreUrl: getShowMoreUrl(baseUrl, keywords),
      products
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);

    return NextResponse.json(
      {
        reply: DEFAULT_ERROR_REPLY,
        productIds: [],
        showMoreUrl: null,
        products: []
      },
      { status: 500 }
    );
  }
}
