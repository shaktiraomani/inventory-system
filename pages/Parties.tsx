import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Party, PartyType } from '../types';
import { UserPlus, Phone, Edit, Trash } from 'lucide-react';

const Parties = () => {
  const { parties, addParty, updateParty, deleteParty } = useData();
  const [formData, setFormData] = useState<Partial<Party>>({ name: '', mobile: '', type: PartyType.CUSTOMER, balance: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateParty(editingId, formData);
    } else {
      addParty(formData as any);
    }
    setIsModalOpen(false);
    setFormData({ name: '', mobile: '', type: PartyType.CUSTOMER, balance: 0 });
    setEditingId(null);
  };

  const openEdit = (party: Party) => {
    setFormData(party);
    setEditingId(party.id);
    setIsModalOpen(true);
  };

  return (
    <div>
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Parties (Customers & Suppliers)</h2>
        <button onClick={() => { setEditingId(null); setIsModalOpen(true); }} className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center">
          <UserPlus className="w-4 h-4 mr-2" /> Add Party
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {parties.map(party => (
          <div key={party.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{party.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${party.type === PartyType.CUSTOMER ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                  {party.type}
                </span>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Balance</p>
                <p className={`font-bold ${party.balance > 0 ? 'text-green-600' : party.balance < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  ₹{Math.abs(party.balance)} {party.balance > 0 ? 'Dr' : party.balance < 0 ? 'Cr' : ''}
                </p>
              </div>
            </div>
            
            <div className="mt-4 flex items-center text-gray-500 text-sm">
              <Phone className="w-4 h-4 mr-2" /> {party.mobile || 'N/A'}
            </div>

            <div className="mt-auto pt-4 flex gap-2 border-t border-gray-50">
               <button onClick={() => openEdit(party)} className="flex-1 py-1.5 text-sm bg-gray-50 hover:bg-gray-100 rounded text-gray-700 flex justify-center items-center">
                 <Edit className="w-3 h-3 mr-1" /> Edit
               </button>
               <button onClick={() => deleteParty(party.id)} className="flex-1 py-1.5 text-sm bg-red-50 hover:bg-red-100 rounded text-red-600 flex justify-center items-center">
                 <Trash className="w-3 h-3 mr-1" /> Delete
               </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Party' : 'Add New Party'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium">Name</label>
                 <input required className="w-full border rounded p-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
               </div>
               <div>
                 <label className="block text-sm font-medium">Type</label>
                 <select className="w-full border rounded p-2" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as PartyType})}>
                   <option value={PartyType.CUSTOMER}>Customer</option>
                   <option value={PartyType.SUPPLIER}>Supplier</option>
                 </select>
               </div>
               <div>
                 <label className="block text-sm font-medium">Mobile</label>
                 <input className="w-full border rounded p-2" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
               </div>
               <div className="flex justify-end gap-2 mt-4">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-100 rounded">Cancel</button>
                 <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Parties;