import React, { useState } from 'react';
import { Gem, Heart, Shield } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Button } from '@/shared/components/Button';

export const ShopPage: React.FC = () => {
  const { user, applyGamificationUpdate } = useAuthStore();
  const [notice, setNotice] = useState<string | null>(null);

  const buyItem = (code: 'STREAK_FREEZE' | 'REFILL_HEARTS', cost: number) => {
    if (user.gems < cost) {
      setNotice('Bạn không đủ Gems để mua vật phẩm này.');
      return;
    }
    if (code === 'REFILL_HEARTS') {
      if (user.heartsCount >= 5) {
        setNotice('Tim của bạn đã đầy (5/5).');
        return;
      }
      applyGamificationUpdate({ gems: user.gems - cost, heartsCount: 5 });
      setNotice('Đã hồi đầy 5 tim!');
    } else {
      if (user.streakFreezeCount >= 2) {
        setNotice('Bạn đã có tối đa 2 Streak Freeze.');
        return;
      }
      applyGamificationUpdate({
        gems: user.gems - cost,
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
          <p className="text-sm text-slate-500">Trang bị vật phẩm hỗ trợ duy trì chuỗi học.</p>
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

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Shield className="w-10 h-10 text-brand-blue" />
            <h3 className="text-lg font-black text-slate-900">Đóng băng chuỗi (Streak Freeze)</h3>
            <p className="text-sm text-slate-600">
              Giữ nguyên Streak nếu bạn lỡ bỏ quên 1 ngày học. Đang có: <strong>{user.streakFreezeCount}/2</strong>.
            </p>
          </div>
          <Button variant="secondary" fullWidth onClick={() => buyItem('STREAK_FREEZE', 200)}>
            Mua — 200 Gems
          </Button>
        </div>

        <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Heart className="w-10 h-10 text-brand-red fill-brand-red" />
            <h3 className="text-lg font-black text-slate-900">Hồi đầy tim (Refill Hearts)</h3>
            <p className="text-sm text-slate-600">
              Khôi phục lập tức đủ 5 tim để tiếp tục học. Hiện có: <strong>{user.heartsCount}/5</strong>.
            </p>
          </div>
          <Button variant="danger" fullWidth onClick={() => buyItem('REFILL_HEARTS', 350)}>
            Mua — 350 Gems
          </Button>
        </div>
      </div>
    </div>
  );
};
