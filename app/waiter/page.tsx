'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Home, Plus, Check, X, Clock } from 'lucide-react';
import Link from 'next/link';

export default function WaiterMode() {
  const { tables, orders, menu, addOrder, updateTable, updateOrder } = useStore();
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [cart, setCart] = useState<{ menuItemId: string; quantity: number; notes?: string }[]>([]);
  const [waiterName, setWaiterName] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const selectedTableData = tables.find(t => t.id === selectedTable);
  const currentOrder = selectedTableData?.currentOrderId
    ? orders.find(o => o.id === selectedTableData.currentOrderId)
    : null;

  const handleAddToCart = (menuItemId: string) => {
    const existing = cart.find(item => item.menuItemId === menuItemId);
    if (existing) {
      setCart(cart.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { menuItemId, quantity: 1 }]);
    }
  };

  const handleRemoveFromCart = (menuItemId: string) => {
    setCart(cart.filter(item => item.menuItemId !== menuItemId));
  };

  const handleUpdateQuantity = (menuItemId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.menuItemId === menuItemId) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handlePlaceOrder = () => {
    if (!selectedTable || cart.length === 0 || !waiterName) {
      alert('Please select a table, add items, and enter your name');
      return;
    }

    const orderItems = cart.map(item => {
      const menuItem = menu.find(m => m.id === item.menuItemId)!;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price,
        notes: item.notes,
        status: 'pending' as const
      };
    });

    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    addOrder({
      tableId: selectedTable,
      items: orderItems,
      status: 'active',
      total,
      waiterName
    });

    setCart([]);
    alert('Order placed successfully!');
  };

  const handleCompleteOrder = () => {
    if (currentOrder) {
      updateOrder(currentOrder.id, {
        status: 'completed',
        completedAt: new Date().toISOString()
      });
      updateTable(selectedTable!, { status: 'available', currentOrderId: undefined });
      setSelectedTable(null);
      alert('Order completed!');
    }
  };

  const categories = Array.from(new Set(menu.map(item => item.category)));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:bg-green-700 p-2 rounded-lg transition">
              <Home className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold">Waiter Mode</h1>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Your Name"
              value={waiterName}
              onChange={(e) => setWaiterName(e.target.value)}
              className="px-4 py-2 rounded-lg text-gray-800"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tables Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Tables</h2>
            <div className="grid grid-cols-2 gap-3">
              {tables.map(table => (
                <button
                  key={table.id}
                  onClick={() => setSelectedTable(table.id)}
                  className={`p-4 rounded-lg border-2 transition ${
                    selectedTable === table.id
                      ? 'border-green-600 bg-green-50'
                      : table.status === 'available'
                      ? 'border-gray-200 bg-white hover:border-green-300'
                      : 'border-orange-300 bg-orange-50'
                  }`}
                >
                  <div className="text-2xl font-bold">T{table.number}</div>
                  <div className="text-xs mt-1 capitalize">{table.status}</div>
                  <div className="text-xs text-gray-500">Cap: {table.capacity}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Current Order */}
          {currentOrder && (
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Current Order</h2>
              <div className="space-y-2">
                {currentOrder.items.map((item, idx) => {
                  const menuItem = menu.find(m => m.id === item.menuItemId)!;
                  return (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{menuItem.name} x{item.quantity}</span>
                      <span className={`font-semibold ${
                        item.status === 'ready' ? 'text-green-600' :
                        item.status === 'preparing' ? 'text-orange-600' :
                        'text-gray-600'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  );
                })}
                <div className="pt-4 border-t flex justify-between font-bold">
                  <span>Total:</span>
                  <span>${currentOrder.total.toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={handleCompleteOrder}
                className="w-full mt-4 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Complete Order
              </button>
            </div>
          )}
        </div>

        {/* Menu Section */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Menu</h2>
          <div className="space-y-6">
            {categories.map(category => (
              <div key={category}>
                <h3 className="font-semibold text-lg mb-3 text-green-600">{category}</h3>
                <div className="space-y-2">
                  {menu.filter(item => item.category === category && item.available).map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleAddToCart(item.id)}
                      className="w-full p-3 bg-gray-50 rounded-lg hover:bg-green-50 transition text-left border border-transparent hover:border-green-300"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">{item.name}</div>
                          <div className="text-sm text-gray-600">${item.price.toFixed(2)}</div>
                        </div>
                        <Plus className="w-5 h-5 text-green-600" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Cart</h2>
          {!selectedTable ? (
            <div className="text-center text-gray-500 py-8">
              <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Select a table to start</p>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>Cart is empty</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 mb-6">
                {cart.map(item => {
                  const menuItem = menu.find(m => m.id === item.menuItemId)!;
                  return (
                    <div key={item.menuItemId} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-semibold">{menuItem.name}</div>
                        <button
                          onClick={() => handleRemoveFromCart(item.menuItemId)}
                          className="text-red-600 hover:bg-red-50 p-1 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpdateQuantity(item.menuItemId, -1)}
                            className="w-8 h-8 bg-white rounded border hover:bg-gray-100"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.menuItemId, 1)}
                            className="w-8 h-8 bg-white rounded border hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <div className="font-semibold">
                          ${(menuItem.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t pt-4 mb-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span>
                    ${cart.reduce((sum, item) => {
                      const menuItem = menu.find(m => m.id === item.menuItemId)!;
                      return sum + (menuItem.price * item.quantity);
                    }, 0).toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={!waiterName}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Place Order
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
