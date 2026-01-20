// src/components/admin/Dashboard.js
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getVanStats } from '../../services/vanService';
import { 
  BarChart3, 
  Calendar, 
  DollarSign, 
  Package, 
  Truck,
  Users,
  TrendingUp,
  CheckCircle
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    todayBookings: 0,
    todayRevenue: 0,
    activePackages: 0,
    totalVans: 0,
    activeVans: 0,
    customerSatisfaction: 4.8
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch booking statistics
      const bookingsQuery = query(collection(db, 'bookings'));
      const bookingsSnapshot = await getDocs(bookingsQuery);
      const totalBookings = bookingsSnapshot.size;

      // Calculate today's bookings and revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTimestamp = Timestamp.fromDate(today);
      
      let todayBookings = 0;
      let todayRevenue = 0;
      
      bookingsSnapshot.forEach((doc) => {
        const booking = doc.data();
        if (booking.scheduledDate && booking.scheduledDate.toDate() >= today) {
          todayBookings++;
          todayRevenue += booking.totalAmount || 0;
        }
      });

      // Fetch package statistics
      const packagesQuery = query(collection(db, 'packages'), where('isActive', '==', true));
      const packagesSnapshot = await getDocs(packagesQuery);
      const activePackages = packagesSnapshot.size;

      // Fetch van statistics
      const vanStats = await getVanStats();

      setStats({
        totalBookings,
        todayBookings,
        todayRevenue,
        activePackages,
        totalVans: vanStats.total,
        activeVans: vanStats.active,
        customerSatisfaction: 4.8
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => {
    const colorClasses = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500'
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          </div>
          <div className={`${colorClasses[color]} p-3 rounded-full`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your car wash business operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Bookings" 
          value={stats.totalBookings} 
          icon={Calendar} 
          color="blue"
        />
        <StatCard 
          title="Today's Bookings" 
          value={stats.todayBookings} 
          icon={TrendingUp} 
          color="green"
        />
        <StatCard 
          title="Today's Revenue" 
          value={`€${stats.todayRevenue.toFixed(2)}`} 
          icon={DollarSign} 
          color="purple"
        />
        <StatCard 
          title="Active Packages" 
          value={stats.activePackages} 
          icon={Package} 
          color="orange"
        />
      </div>

      {/* Van Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard 
          title="Total Vans" 
          value={stats.totalVans} 
          icon={Truck} 
          color="blue"
          subtitle={`${stats.activeVans} active`}
        />
        <StatCard 
          title="Customer Satisfaction" 
          value={stats.customerSatisfaction} 
          icon={CheckCircle} 
          color="green"
          subtitle="out of 5.0"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Calendar className="w-5 h-5 text-blue-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">View Bookings</div>
              <div className="text-sm text-gray-500">Manage all bookings</div>
            </div>
          </button>
          <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Truck className="w-5 h-5 text-green-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Manage Vans</div>
              <div className="text-sm text-gray-500">Update van status</div>
            </div>
          </button>
          <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Package className="w-5 h-5 text-purple-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Services</div>
              <div className="text-sm text-gray-500">Edit services & packages</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;