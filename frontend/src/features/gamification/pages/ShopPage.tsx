import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Gem, Heart, Shield, ShoppingBag } from 'lucide-react';
import { apiClient } from '@/config/axios';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Button } from '@/shared/components/Button';
import type { ApiResponse, ShopItem } from '@/shared/types/api';

async function fetchShopItems(): Promise<ShopItem[]> {
  const { data } = await apiClient.get<ApiResponse<ShopItem[]>>('/shop/items');
  return data.data;
}

export const ShopPage: React.FC = () => {
  const { user, applyGamificationUpdate } = useAuthStore();
  const [notice, setNotice] = useState<string | null>(null);

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['shop-items'],
    queryFn: fetchShopItems,
  });

  const handleBuy = async (item: ShopItem) => {
    const hasToken = Boolean(localStorage.getItem('nihongo_access_token'));
    if (hasToken) {
      try {
        const { data } = await apiClient.post<
          ApiResponse<{ remainingGems: number; heartsCount: number; streakFreezeCount: number }>
        >(`/shop/items/${item.id}/purchase`);
        applyGamificationUpdate({
          gems: data.data.remainingGems,
          heartsCount: data.data.heartsCount,
          streakFreezeCount: data.data.streakFreezeCount,
        });
        setNotice(`Đã mua ${item.name} thành công!`);
        return;
      } catch {
        setNotice('Giao dịch thất bại. Vui lòng kiểm tra số Gems hoặc trạng thái đăng nhập.');
        return;
      }
    }

    if (user.gems < item.gemCost) {
      setNotice('Bạn không đủ Gems để mua vật phẩm này.');
      return;
    }
    if (item.code === 'REFILL_HEARTS') {
      if (user.heartsCount >= 5) {
        setNotice('Tim của bạn đã đầy (5/5).');
        return;
      }
      applyGamificationUpdate({ gems: user.gems - item.gemCost, heartsCount: 5 });
      setNotice('Đã hồi đầy 5 tim!');
    } else if (item.code === 'STREAK_FREEZE') {
      if (user.streakFreezeCount >= item.maxQuantity) {
        setNotice(`Bạn đã đạt giới hạn tối đa ${item.maxQuantity} Streak Freeze.`);
        return;
      }
      applyGamificationUpdate({
        gems: user.gems - item.gemCost,
        streakFreezeCount: user.streakFreezeCount + 1,
      });
      setNotice('Đã mua Streak Freeze thành công!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Cửa hàng Gems</h2>
          <p className="text-sm text-slate-500">Vật phẩm được đồng bộ trực tiếp từ bảng `shop_items` trong MySQL.</p>
        </div>
        <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-sky-50 text-brand-blue font-black">
          <Gem className="w-5 h-5" />
          <span>{user.gems} Gems</span>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
          {notice}
        </div>
      )}

      {isLoading ? (
        <div className="py-12 text-center font-bold text-slate-400">Đang tải cửa hàng...</div>
      ) : isError ? (
        <div className="py-12 text-center font-bold text-brand-red">Không thể tải vật phẩm cửa hàng.</div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((item) => {
            const isHearts = item.code === 'REFILL_HEARTS';
            const isFreeze = item.code === 'STREAK_FREEZE';
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  {isHearts ? (
                    <Heart className="w-10 h-10 text-brand-red fill-brand-red" />
                  ) : isFreeze ? (
                    <Shield className="w-10 h-10 text-brand-blue" />
                  ) : (
                    <ShoppingBag className="w-10 h-10 text-brand-green" />
                  )}
                  <h3 className="text-lg font-black text-slate-900">{item.name}</h3>
                  <p className="text-sm text-slate-600">{item.description}</p>
                </div>
                <Button
                  variant={isHearts ? 'danger' : 'secondary'}
                  fullWidth
                  onClick={() => handleBuy(item)}
                >
                  Mua — {item.gemCost} Gems
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
