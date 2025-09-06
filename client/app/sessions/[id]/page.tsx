'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { sessionsAPI, attendanceAPI } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Camera, CheckCircle, XCircle, Clock, Users, ArrowLeft } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface Player {
  _id: string;
  name: string;
  age: number;
  ageGroup: string;
  attendanceStats: {
    regularSessionsUsed: number;
    complimentarySessionsUsed: number;
    totalSessionsAttended: number;
  };
  attendance?: {
    _id: string;
    status: string;
    photo?: string;
    notes?: string;
    markedAt: string;
  };
}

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

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingAttendance, setUpdatingAttendance] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<string | null>(null);
  const coach = auth.getCurrentCoach();

  useEffect(() => {
    if (sessionId) {
      fetchSessionData();
    }
  }, [sessionId]);

  const fetchSessionData = async () => {
    try {
      const response = await sessionsAPI.getPlayers(sessionId);
      setSession(response.data.session);
      setPlayers(response.data.players);
    } catch (error) {
      console.error('Error fetching session data:', error);
      toast.error('Failed to load session data');
    } finally {
      setIsLoading(false);
    }
  };

  const markAttendance = async (playerId: string, status: string, photo?: string, notes?: string) => {
    setUpdatingAttendance(playerId);
    try {
      await attendanceAPI.mark({
        sessionId,
        playerId,
        status,
        photo,
        notes,
      });
      
      // Update local state
      setPlayers(prev => 
        prev.map(player => 
          player._id === playerId 
            ? { 
                ...player, 
                attendance: {
                  _id: 'temp',
                  status,
                  photo,
                  notes,
                  markedAt: new Date().toISOString()
                }
              }
            : player
        )
      );
      
      toast.success('Attendance marked successfully');
    } catch (error) {
      console.error('Error marking attendance:', error);
      toast.error('Failed to mark attendance');
    } finally {
      setUpdatingAttendance(null);
    }
  };

  const capturePhoto = (playerId: string) => {
    setShowCamera(playerId);
  };

  const handlePhotoCapture = (playerId: string, photoData: string) => {
    // In a real app, you'd upload this to a server
    // For now, we'll just store it as base64
    setShowCamera(null);
    // You could call markAttendance with the photo data here
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present-regular':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'present-complimentary':
        return <CheckCircle className="h-5 w-5 text-yellow-500" />;
      case 'absent':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present-regular':
        return 'status-present-regular';
      case 'present-complimentary':
        return 'status-present-complimentary';
      case 'absent':
        return 'status-absent';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'present-regular':
        return 'Present (Regular)';
      case 'present-complimentary':
        return 'Present (Complimentary)';
      case 'absent':
        return 'Absent';
      default:
        return 'Not Marked';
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

  if (!session) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900">Session not found</h2>
            <p className="mt-2 text-gray-500">The requested session could not be found.</p>
            <Link href="/sessions" className="btn btn-primary mt-4">
              Back to Sessions
            </Link>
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
            <div className="flex items-center space-x-4">
              <Link href="/sessions" className="btn btn-secondary btn-sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {session.timeSlot === 'morning' ? 'Morning' : 'Evening'} Session
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  {session.ageGroup} • {session.coach.name} • {new Date(session.date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`status-badge ${getStatusColor(session.status)}`}>
                {session.status.replace('-', ' ')}
              </span>
            </div>
          </div>

          {/* Session Info */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {players.length} players
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {players.filter(p => p.attendance?.status?.includes('present')).length} present
                  </span>
                </div>
              </div>
              {session.notes && (
                <div className="text-sm text-gray-600">
                  <strong>Notes:</strong> {session.notes}
                </div>
              )}
            </div>
          </div>

          {/* Players List */}
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Player Attendance</h2>
            <div className="space-y-3">
              {players.map((player) => (
                <div key={player._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(player.attendance?.status || '')}
                    <div>
                      <h3 className="font-medium text-gray-900">{player.name}</h3>
                      <p className="text-sm text-gray-500">
                        Age {player.age} • Regular: {player.attendanceStats.regularSessionsUsed}/12 • 
                        Complimentary: {player.attendanceStats.complimentarySessionsUsed}/3
                      </p>
                      {player.attendance?.notes && (
                        <p className="text-sm text-gray-600 mt-1">{player.attendance.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`status-badge ${getStatusColor(player.attendance?.status || '')}`}>
                      {getStatusText(player.attendance?.status || '')}
                    </span>
                    
                    {!player.attendance && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => markAttendance(player._id, 'present-regular')}
                          disabled={updatingAttendance === player._id}
                          className="btn btn-success btn-sm"
                        >
                          {updatingAttendance === player._id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          ) : (
                            'Present'
                          )}
                        </button>
                        <button
                          onClick={() => markAttendance(player._id, 'present-complimentary')}
                          disabled={updatingAttendance === player._id}
                          className="btn btn-warning btn-sm"
                        >
                          Complimentary
                        </button>
                        <button
                          onClick={() => markAttendance(player._id, 'absent')}
                          disabled={updatingAttendance === player._id}
                          className="btn btn-danger btn-sm"
                        >
                          Absent
                        </button>
                      </div>
                    )}
                    
                    {player.attendance && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => capturePhoto(player._id)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Camera className="h-4 w-4 mr-1" />
                          Photo
                        </button>
                        <button
                          onClick={() => markAttendance(player._id, '')}
                          className="btn btn-secondary btn-sm"
                        >
                          Reset
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Camera Modal */}
          {showCamera && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Take Photo for {players.find(p => p._id === showCamera)?.name}
                </h3>
                <div className="text-center">
                  <div className="bg-gray-100 rounded-lg p-8 mb-4">
                    <Camera className="h-12 w-12 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-500 mt-2">
                      Camera functionality would be implemented here
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowCamera(null)}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handlePhotoCapture(showCamera, 'mock-photo-data')}
                      className="btn btn-primary"
                    >
                      Capture Photo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
