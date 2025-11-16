'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Home, Plus, Edit2, Trash2, Save, X, Table as TableIcon, Coffee, Package, BookOpen } from 'lucide-react';
import Link from 'next/link';

type Tab = 'tables' | 'menu' | 'inventory' | 'recipes';

export default function AdminPanel() {
  const {
    tables, menu, inventory, recipes,
    addTable, updateTable, deleteTable,
    addMenuItem, updateMenuItem, deleteMenuItem,
    addInventoryItem, updateInventoryItem, deleteInventoryItem,
    addRecipe, updateRecipe, deleteRecipe
  } = useStore();

  const [activeTab, setActiveTab] = useState<Tab>('tables');
  const [mounted, setMounted] = useState(false);

  // Table form
  const [tableForm, setTableForm] = useState<{ number: string; capacity: string; status: 'available' | 'occupied' | 'reserved' }>({ number: '', capacity: '', status: 'available' });
  const [editingTable, setEditingTable] = useState<string | null>(null);

  // Menu form
  const [menuForm, setMenuForm] = useState({ name: '', category: '', price: '', prepTime: '', available: true });
  const [editingMenu, setEditingMenu] = useState<string | null>(null);

  // Inventory form
  const [inventoryForm, setInventoryForm] = useState({ name: '', quantity: '', unit: '', minStock: '', category: '' });
  const [editingInventory, setEditingInventory] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableForm.number || !tableForm.capacity) return;

    const tableData = {
      number: parseInt(tableForm.number),
      capacity: parseInt(tableForm.capacity),
      status: tableForm.status as 'available' | 'occupied' | 'reserved'
    };

    if (editingTable) {
      updateTable(editingTable, tableData);
      setEditingTable(null);
    } else {
      addTable(tableData);
    }
    setTableForm({ number: '', capacity: '', status: 'available' });
  };

  const handleMenuSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.name || !menuForm.category || !menuForm.price) return;

    const menuData = {
      name: menuForm.name,
      category: menuForm.category,
      price: parseFloat(menuForm.price),
      prepTime: menuForm.prepTime ? parseInt(menuForm.prepTime) : undefined,
      available: menuForm.available
    };

    if (editingMenu) {
      updateMenuItem(editingMenu, menuData);
      setEditingMenu(null);
    } else {
      addMenuItem(menuData);
    }
    setMenuForm({ name: '', category: '', price: '', prepTime: '', available: true });
  };

  const handleInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inventoryForm.name || !inventoryForm.quantity || !inventoryForm.unit) return;

    const inventoryData = {
      name: inventoryForm.name,
      quantity: parseFloat(inventoryForm.quantity),
      unit: inventoryForm.unit,
      minStock: parseFloat(inventoryForm.minStock) || 0,
      category: inventoryForm.category
    };

    if (editingInventory) {
      updateInventoryItem(editingInventory, inventoryData);
      setEditingInventory(null);
    } else {
      addInventoryItem(inventoryData);
    }
    setInventoryForm({ name: '', quantity: '', unit: '', minStock: '', category: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:bg-blue-700 p-2 rounded-lg transition">
              <Home className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'tables' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <TableIcon className="w-5 h-5" />
            Tables
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'menu' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Coffee className="w-5 h-5" />
            Menu
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'inventory' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Package className="w-5 h-5" />
            Inventory
          </button>
          <button
            onClick={() => setActiveTab('recipes')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'recipes' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            Recipes
          </button>
        </div>

        {/* Tables Management */}
        {activeTab === 'tables' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">{editingTable ? 'Edit' : 'Add'} Table</h2>
              <form onSubmit={handleTableSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Table Number</label>
                  <input
                    type="number"
                    value={tableForm.number}
                    onChange={(e) => setTableForm({ ...tableForm, number: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Capacity</label>
                  <input
                    type="number"
                    value={tableForm.capacity}
                    onChange={(e) => setTableForm({ ...tableForm, capacity: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Status</label>
                  <select
                    value={tableForm.status}
                    onChange={(e) => setTableForm({ ...tableForm, status: e.target.value as any })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="reserved">Reserved</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    {editingTable ? 'Update' : 'Add'}
                  </button>
                  {editingTable && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTable(null);
                        setTableForm({ number: '', capacity: '', status: 'available' });
                      }}
                      className="px-4 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">All Tables</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {tables.map(table => (
                  <div key={table.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold">Table {table.number}</div>
                      <div className="text-sm text-gray-600">
                        Capacity: {table.capacity} | Status: {table.status}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingTable(table.id);
                          setTableForm({
                            number: table.number.toString(),
                            capacity: table.capacity.toString(),
                            status: table.status
                          });
                        }}
                        className="p-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this table?')) deleteTable(table.id);
                        }}
                        className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Menu Management */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">{editingMenu ? 'Edit' : 'Add'} Menu Item</h2>
              <form onSubmit={handleMenuSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Name</label>
                  <input
                    type="text"
                    value={menuForm.name}
                    onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Category</label>
                  <input
                    type="text"
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Prep Time (minutes)</label>
                  <input
                    type="number"
                    value={menuForm.prepTime}
                    onChange={(e) => setMenuForm({ ...menuForm, prepTime: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={menuForm.available}
                    onChange={(e) => setMenuForm({ ...menuForm, available: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <label className="text-sm font-semibold">Available</label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    {editingMenu ? 'Update' : 'Add'}
                  </button>
                  {editingMenu && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMenu(null);
                        setMenuForm({ name: '', category: '', price: '', prepTime: '', available: true });
                      }}
                      className="px-4 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">Menu Items</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {menu.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-sm text-gray-600">
                        {item.category} | ${item.price.toFixed(2)} | {item.available ? 'Available' : 'Unavailable'}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingMenu(item.id);
                          setMenuForm({
                            name: item.name,
                            category: item.category,
                            price: item.price.toString(),
                            prepTime: item.prepTime?.toString() || '',
                            available: item.available
                          });
                        }}
                        className="p-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this menu item?')) deleteMenuItem(item.id);
                        }}
                        className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Inventory Management */}
        {activeTab === 'inventory' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">{editingInventory ? 'Edit' : 'Add'} Inventory Item</h2>
              <form onSubmit={handleInventorySubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Name</label>
                  <input
                    type="text"
                    value={inventoryForm.name}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Category</label>
                  <input
                    type="text"
                    value={inventoryForm.category}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    value={inventoryForm.quantity}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, quantity: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Unit</label>
                  <input
                    type="text"
                    value={inventoryForm.unit}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, unit: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="e.g., kg, L, pcs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Minimum Stock</label>
                  <input
                    type="number"
                    step="0.01"
                    value={inventoryForm.minStock}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, minStock: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    {editingInventory ? 'Update' : 'Add'}
                  </button>
                  {editingInventory && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingInventory(null);
                        setInventoryForm({ name: '', quantity: '', unit: '', minStock: '', category: '' });
                      }}
                      className="px-4 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">Inventory Items</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {inventory.map(item => {
                  const isLowStock = item.quantity <= item.minStock;
                  return (
                    <div key={item.id} className={`flex items-center justify-between p-4 rounded-lg ${
                      isLowStock ? 'bg-red-50 border-2 border-red-300' : 'bg-gray-50'
                    }`}>
                      <div>
                        <div className="font-semibold">{item.name}</div>
                        <div className="text-sm text-gray-600">
                          {item.quantity} {item.unit} | Min: {item.minStock} {item.unit}
                        </div>
                        <div className="text-xs text-gray-500">{item.category}</div>
                        {isLowStock && (
                          <div className="text-xs text-red-600 font-semibold mt-1">⚠️ LOW STOCK</div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingInventory(item.id);
                            setInventoryForm({
                              name: item.name,
                              quantity: item.quantity.toString(),
                              unit: item.unit,
                              minStock: item.minStock.toString(),
                              category: item.category
                            });
                          }}
                          className="p-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this inventory item?')) deleteInventoryItem(item.id);
                          }}
                          className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Recipes */}
        {activeTab === 'recipes' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Recipe Management</h2>
            <p className="text-gray-600">Recipe management system - Link menu items with inventory ingredients for automatic stock tracking.</p>
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">Coming soon: Full recipe builder with ingredient mapping and auto-deduction from inventory.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
