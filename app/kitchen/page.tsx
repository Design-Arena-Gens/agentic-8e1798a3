'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Home, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function KitchenDisplay() {
  const { orders, menu, tables, updateOrderItemStatus } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const activeOrders = orders.filter(o => o.status === 'active');

  const handleStatusUpdate = (orderId: string, menuItemId: string, newStatus: 'preparing' | 'ready') => {
    updateOrderItemStatus(orderId, menuItemId, newStatus);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="bg-orange-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:bg-orange-700 p-2 rounded-lg transition">
              <Home className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold">Kitchen Display System</h1>
          </div>
          <div className="text-xl font-semibold">
            Active Orders: {activeOrders.length}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {activeOrders.length === 0 ? (
          <div className="text-center py-20">
            <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-500 opacity-50" />
            <h2 className="text-3xl font-bold text-gray-500">No Active Orders</h2>
            <p className="text-gray-600 mt-2">All caught up!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeOrders.map(order => {
              const table = tables.find(t => t.id === order.tableId);
              const pendingItems = order.items.filter(item => item.status === 'pending' || item.status === 'preparing');

              if (pendingItems.length === 0) return null;

              return (
                <div key={order.id} className="bg-gray-800 rounded-xl shadow-2xl p-6 border-2 border-gray-700">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-3xl font-bold text-orange-400">
                        Table {table?.number}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {format(new Date(order.createdAt), 'HH:mm')}
                      </p>
                      {order.waiterName && (
                        <p className="text-sm text-gray-400">Waiter: {order.waiterName}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-500" />
                      <span className="text-sm text-gray-400">
                        {Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000)}m
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {order.items.map((item, idx) => {
                      if (item.status === 'ready' || item.status === 'served') return null;

                      const menuItem = menu.find(m => m.id === item.menuItemId)!;
                      const isPreparing = item.status === 'preparing';

                      return (
                        <div key={idx} className={`p-4 rounded-lg border-2 ${
                          isPreparing ? 'bg-yellow-900 border-yellow-600' : 'bg-gray-700 border-gray-600'
                        }`}>
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <div className="text-xl font-bold">{menuItem.name}</div>
                              <div className="text-2xl font-bold text-orange-400 mt-1">
                                x{item.quantity}
                              </div>
                              {item.notes && (
                                <div className="mt-2 text-sm text-yellow-300 flex items-start gap-2">
                                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                  <span>{item.notes}</span>
                                </div>
                              )}
                            </div>
                            {menuItem.prepTime && (
                              <div className="text-sm text-gray-400">
                                ~{menuItem.prepTime}min
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {!isPreparing ? (
                              <button
                                onClick={() => handleStatusUpdate(order.id, item.menuItemId, 'preparing')}
                                className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-lg font-semibold transition"
                              >
                                Start Preparing
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusUpdate(order.id, item.menuItemId, 'ready')}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-semibold transition"
                              >
                                Mark Ready
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
