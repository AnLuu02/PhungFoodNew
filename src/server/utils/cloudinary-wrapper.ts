import cloudinary from '~/lib/config/cloudinary/server';

export async function withCloudinaryRollback<T>(publicIds: string | string[], operation: () => Promise<T>): Promise<T> {
  const ids = Array.isArray(publicIds) ? publicIds : [publicIds];

  try {
    return await operation();
  } catch (error) {
    const validIds = ids.filter(id => Boolean(id && id.trim()));

    if (validIds.length > 0) {
      const results = await Promise.allSettled(validIds.map(id => cloudinary.uploader.destroy(id)));

      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`[Cloudinary Rollback] Lỗi khi xóa ảnh rác (${validIds[index]}):`, result.reason);
        }
      });
    }

    throw error;
  }
}
