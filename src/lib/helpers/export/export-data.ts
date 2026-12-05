import dayjs from '~/lib/config/dayjs';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { db } from '~/server/db';
import { listCategoryService } from '~/server/modules/category/category.service';
import { listContactService } from '~/server/modules/contact/contact.service';
import { listMaterialService } from '~/server/modules/material/material.service';
import { listOrderService } from '~/server/modules/order/order.service';
import { listProductService } from '~/server/modules/product/product.service';
import { listReviewService } from '~/server/modules/review/review.service';
import { listSubCategoryService } from '~/server/modules/sub-category/sub-category.service';
import { adminListUserService } from '~/server/modules/user/user.service';
import { listVoucherService } from '~/server/modules/voucher/voucher.service';
import {
  CategorySafe,
  MaterialSafe,
  OrderSafe,
  ProductDetail,
  ReviewSafe,
  SubCategorySafe,
  UserSafe,
  VoucherSafe
} from '~/shared';

export async function getUserData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await adminListUserService(db, {
    limit,
    page,
    search: s,
    view: 'safe',
    includeDeleted: false,
    excludeGuests: true,
    sort: []
  });
  const users = (data?.items ?? []) as UserSafe[];
  return users.map(item => ({
    'Mã định danh': item.id,
    'Khách hàng': item.name,
    'Email khách hàng': item.email,
    'Giới tính': item.gender,
    'Số điện thoại': item?.phone ?? 'Đang cập nhật',
    'Địa chỉ': item.address?.fullAddress ?? 'Đang cập nhật',
    'Cấp thành viên': item.level,
    'Vai trò': item.role?.name,
    'Số lượng đơn hàng': item._count.orders + ' đơn',
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}
export async function getOrderData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listOrderService(db, {
    limit,
    page,
    search: s,
    view: 'safe',
    sort: []
  });
  const orders = (data?.items ?? []) as OrderSafe[];
  return orders.map(item => ({
    'Mã đơn': item.id,
    'Khách hàng': item.user.name,
    'Địa chỉ giao hàng': item.delivery?.address?.fullAddress ?? 'Đang cập nhật',
    'Giá gốc': item.originalAmount,
    'Giá cuối cùng': item.finalAmount,
    'Giảm giá': item.discountAmount,
    'Số lượng sản phẩm': item?._count.orderItems + ' món',
    'Ngày đặt': dayjs(item.createdAt).format('DD-MM-YYYY'),
    'Ngày hoàn thành': dayjs(item.updatedAt).format('DD-MM-YYYY')
  }));
}
export async function getProductData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listProductService(db, {
    limit,
    page,
    search: s,
    sort: [],
    view: 'detail',
    status: 'active',
    'nguyen-lieu': []
  });

  const products = (data?.items ?? []) as ProductDetail[];

  return products.map(item => ({
    ID: item.id,
    'Tên sản phẩm': item.name,
    'Mô tả': item.description,
    'Giá sản phẩm': formatPriceLocaleVi(toNumber(item.price, 0)),
    'Đánh giá': item.rating + ' sao',
    'Giảm giá': formatPriceLocaleVi(toNumber(item.discount, 0)),
    'Số lương khả dụng': item.availableQuantity,
    'Đã bán': item.soldQuantity,
    'Nguyên liệu': item.materials.map((m, index) => (index === item.materials.length - 1 ? m.name : m.name + ', ')),
    'Thuộc danh mục': item.subCategory?.name ?? 'Đang cập nhật',
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}
export async function getReviewData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listReviewService(db, {
    limit,
    page,
    search: s,
    view: 'safe',
    sort: []
  });
  const reviews = (data?.items ?? []) as ReviewSafe[];
  return reviews.map(item => ({
    ID: item.id,
    'Người dùng': item?.user?.name ?? 'Khách hàng',
    'Email người dùng': item?.user?.email ?? 'Đang cập nhật',
    'Bình luận': item.comment,
    'Đánh giá': item.rating + ' sao',
    'Sản phẩm đánh giá': item.product.name,
    'ID sản phẩm': item.product.id,
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}
export async function getMaterialData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listMaterialService(db, {
    limit,
    page,
    search: s,
    view: 'safe',
    sort: []
  });
  const materials = (data?.items ?? []) as MaterialSafe[];
  return materials.map(item => ({
    ID: item.id,
    Tên: item.name,
    'Mô tả': item?.description ?? 'Đang cập nhật',
    'Danh mục': item.category,
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}
export async function getCategoriesData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listCategoryService(db, {
    limit,
    page,
    search: s,
    sort: [],
    view: 'safe'
  });
  const categories = (data?.items ?? []) as CategorySafe[];
  return categories.map(item => ({
    'Mã Danh Mục': item.id,
    'Tên Danh Mục': item.name,
    'Mô tả': item.description,
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}

export async function getSubCategoriesData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listSubCategoryService(db, {
    limit,
    page,
    search: s,
    sort: [],
    view: 'safe'
  });

  const subCategories = (data?.items ?? []) as SubCategorySafe[];
  return subCategories.map(item => ({
    'Mã Danh Mục Con': item.id,
    'Tên Danh Mục Con': item.name,
    'Thuộc danh mục': item.category.name,
    'Mô tả': item.description,
    'Ngày tạo': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}
export async function getContactData({ limit, page, search }: { limit: number; page: number; search?: string }) {
  const data = await listContactService(db, {
    limit,
    page,
    search,
    sort: []
  });
  return data.items.map(item => ({
    'Tên Người dùng': item.fullName,
    'Email Người dùng': item.email,
    'Số điện thoại Người dùng': item.phone,
    'Nội dung': item.message,
    Loại: item.type,
    'Trạng thái': item.responded ? 'Đang phản hồi' : 'Chờ xử lý',
    'Ngày gửi': dayjs(item.createdAt).format('DD-MM-YYYY')
  }));
}

export async function getVoucherData({ limit, page, s }: { limit: number; page: number; s?: string }) {
  const data = await listVoucherService(db, {
    limit,
    page,
    search: s,
    status: [],
    sort: [],
    view: 'safe'
  });

  const vouchers = (data?.items ?? []) as VoucherSafe[];
  return vouchers.map(item => ({
    ID: item.id,
    Tên: item.name,
    Mã: item.code,
    'Đơn tối thiểu': formatPriceLocaleVi(toNumber(item.minOrderPrice)),
    'Giảm giá tối đa': formatPriceLocaleVi(toNumber(item.maxDiscount)),
    'Giá trị giảm giá':
      item.type === 'FIXED' ? formatPriceLocaleVi(toNumber(item.discountValue)) : toNumber(item.discountValue) + '%',
    Loại: item.type === 'FIXED' ? 'Tiền mặt' : 'Phần trăm',
    'Mô tả': item.description,
    'Ngày bắt đầu': dayjs(item.startDate).format('DD-MM-YYYY'),
    'Ngày kết thúc': dayjs(item.endDate).format('DD-MM-YYYY'),
    'Số lượng': item.quantity,
    'Số lượng cho người dùng': item.quantityForUser,
    'Đã dùng': item.usedQuantity
  }));
}
