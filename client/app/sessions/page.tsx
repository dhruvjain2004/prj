'use client';

import { useState, useEffect } from 'react';
import { sessionsAPI } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Calendar, Clock, Users, CheckCircle, XCircle, Play, Pause } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Link from 'next/link';

interface Session {
  _id: string;
  date: string;
  timeSlot: string;
  ageGroup: string;
  status: string;
  coach: {
    name: string;
    username: string;
  };
  notes?: string;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const coach = auth.getCurrentCoach();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await sessionsAPI.getToday();
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSessionStatus = async (sessionId: string, newStatus: string) => {
    setUpdatingStatus(sessionId);
    try {
      await sessionsAPI.updateStatus(sessionId, newStatus);
      setSessions(prev => 
        prev.map(session => 
          session._id === sessionId 
            ? { ...session, status: newStatus }
            : session
        )
      );
    } catch (error) {
      console.error('Error updating session status:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'in-progress':
        return <Play className="h-5 w-5 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'status-scheduled';
      case 'in-progress':
        return 'status-in-progress';
      case 'completed':
        return 'status-completed';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusActions = (session: Session) => {
    switch (session.status) {
      case 'scheduled':
        return (
          <button
            onClick={() => updateSessionStatus(session._id, 'in-progress')}
            disabled={updatingStatus === session._id}
            className="btn btn-primary btn-sm"
          >
            {updatingStatus === session._id ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Start Session'
            )}
          </button>
        );
      case 'in-progress':
        return (
          <button
            onClick={() => updateSessionStatus(session._id, 'completed')}
            disabled={updatingStatus === session._id}
            className="btn btn-success btn-sm"
          >
            {updatingStatus === session._id ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Complete Session'
            )}
          </button>
        );
      case 'completed':
        return (
          <span className="text-sm text-green-600 font-medium">
            Session Completed
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Today's Sessions</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage your {coach?.ageGroup} team sessions
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-500">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>

          {/* Sessions List */}
          {sessions.length === 0 ? (
            <div className="card text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No sessions today</h3>
              <p className="mt-1 text-sm text-gray-500">
                No sessions are scheduled for your age group today.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div key={session._id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(session.status)}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {session.timeSlot === 'morning' ? 'Morning' : 'Evening'} Session
                        </h3>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-500">
                            {session.ageGroup} • {session.coach.name}
                          </span>
                          <span className={`status-badge ${getStatusColor(session.status)}`}>
                            {session.status.replace('-', ' ')}
                          </span>
                        </div>
                        {session.notes && (
                          <p className="text-sm text-gray-600 mt-1">{session.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusActions(session)}
                      <Link
                        href={`/sessions/${session._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Users className="h-4 w-4 mr-1" />
                        View Players
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
