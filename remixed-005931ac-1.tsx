import React, { useState, useMemo } from 'react';
import { Trophy, TrendingUp, Award, Users, Star, BarChart3, Download, Image } from 'lucide-react';

const KaizenFestApp = () => {
  const teams = {
    ZAZEN: ['MOHAMMED SINAN K N', 'MUHAMMED ZAYAN V', 'RUMAIS P', 'MUHAMMED MINHAL P', 'MUHAMMED HASHMIL', 'AADHIL RAHMAN T', 'MUHAMMAD AFROZ'],
    DOZEN: ['MUHAMMED SABEEB P', 'FAHAD K', 'MUHAMMED ADIL', 'MUJEEB RAHMAN T', 'MOHAMMED SINAN K', 'AFWAAN AHMED', 'MOHAMMED IRFAN'],
    ROSEN: ['MUHAMMAD AMEEN', 'AHMED YASEEN E', 'MUHAMMAD SWALAH K F', 'MOHAMED FARSIN P', 'MUHAMMED AJMAL P K', 'SUFIYAN SALIH K V', 'MOHAMED SINAN V P', 'SHEHIN MOHAMMED T P'],
    WEZEN: ['MUHAMMED SHAHIN', 'SHAHEED', 'MOHAMED FOUZ K P', 'MUHAMMED ABDUL BASITH V P', 'MUHAMMAD SAHAL', 'MUHAMMED MUNAVVARALI M P', 'MOHAMMED RIZWAN P', 'MUHAMMED SINAN A k']
  };

  const subjects = ['English', 'Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science', 'Hindi', 'Social Science', 'Arabic', 'Malayalam'];

  const [activeView, setActiveView] = useState('dashboard');
  const [scores, setScores] = useState(() => {
    const initial = {};
    Object.entries(teams).forEach(([team, students]) => {
      students.forEach(student => {
        initial[student] = {};
        subjects.forEach(subject => {
          initial[student][subject] = { Q: 0, Exam: 0 };
        });
      });
    });
    return initial;
  });

  const calculations = useMemo(() => {
    const studentData = [];
    Object.entries(teams).forEach(([team, students]) => {
      students.forEach(student => {
        let qTotal = 0;
        let examTotal = 0;
        subjects.forEach(subject => {
          qTotal += scores[student][subject].Q;
          examTotal += scores[student][subject].Exam;
        });
        studentData.push({
          name: student,
          team,
          qTotal,
          examTotal,
          grandTotal: qTotal + examTotal
        });
      });
    });

    studentData.sort((a, b) => b.grandTotal - a.grandTotal);
    studentData.forEach((student, index) => {
      student.rank = index + 1;
    });

    const teamStats = {};
    ['ZAZEN', 'DOZEN', 'ROSEN', 'WEZEN'].forEach(team => {
      const teamStudents = studentData.filter(s => s.team === team);
      const combinedTotal = teamStudents.reduce((sum, s) => sum + s.grandTotal, 0);
      const examTotal = teamStudents.reduce((sum, s) => sum + s.examTotal, 0);
      const qTotal = teamStudents.reduce((sum, s) => sum + s.qTotal, 0);
      teamStats[team] = {
        combinedTotal,
        examTotal,
        qTotal,
        average: (combinedTotal / teamStudents.length).toFixed(2),
        students: teamStudents.length
      };
    });

    const teamRanks = Object.entries(teamStats)
      .sort((a, b) => b[1].combinedTotal - a[1].combinedTotal)
      .map(([team], index) => ({ team, rank: index + 1 }));

    teamRanks.forEach(({ team, rank }) => {
      teamStats[team].rank = rank;
    });

    const topPerformer = studentData[0];
    const top5Performers = studentData.slice(0, 5);

    // Get top performer from each team
    const teamToppers = {};
    ['ZAZEN', 'DOZEN', 'ROSEN', 'WEZEN'].forEach(team => {
      const teamStudents = studentData.filter(s => s.team === team);
      if (teamStudents.length > 0) {
        teamToppers[team] = teamStudents[0];
      }
    });

    return { studentData, teamStats, topPerformer, top5Performers, teamToppers };
  }, [scores]);

  const updateScore = (student, subject, type, value) => {
    const numValue = Math.max(0, Math.min(100, parseInt(value) || 0));
    setScores(prev => ({
      ...prev,
      [student]: {
        ...prev[student],
        [subject]: {
          ...prev[student][subject],
          [type]: numValue
        }
      }
    }));
  };

  const teamColors = {
    ZAZEN: { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', badge: 'bg-red-500' },
    DOZEN: { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', badge: 'bg-blue-500' },
    ROSEN: { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', badge: 'bg-green-500' },
    WEZEN: { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', badge: 'bg-yellow-500' }
  };

  const downloadExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add headers
    csvContent += "Team,Student Name,";
    subjects.forEach(subject => {
      csvContent += `${subject} Q,${subject} Exam,`;
    });
    csvContent += "Q Total,Exam Total,Grand Total,Rank\n";
    
    // Add student data
    calculations.studentData.forEach(student => {
      csvContent += `${student.team},${student.name},`;
      subjects.forEach(subject => {
        csvContent += `${scores[student.name][subject].Q},${scores[student.name][subject].Exam},`;
      });
      csvContent += `${student.qTotal},${student.examTotal},${student.grandTotal},${student.rank}\n`;
    });
    
    // Add team summary
    csvContent += "\n\nTeam Summary\n";
    csvContent += "Team,Rank,Combined Total,Quiz Total,Exam Total,Average per Student,Students\n";
    Object.entries(calculations.teamStats)
      .sort((a, b) => a[1].rank - b[1].rank)
      .forEach(([team, stats]) => {
        csvContent += `${team},${stats.rank},${stats.combinedTotal},${stats.qTotal},${stats.examTotal},${stats.average},${stats.students}\n`;
      });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "KAIZEN_2025_Results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#4C1D95');
    gradient.addColorStop(1, '#6366F1');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 90px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('KAIZEN 2025', canvas.width / 2, 120);
    
    ctx.font = 'bold 45px Arial';
    ctx.fillText('Results Dashboard', canvas.width / 2, 190);
    
    // Top 5 Performers Section
    ctx.font = 'bold 50px Arial';
    ctx.fillText('🏆 TOP 5 PERFORMERS 🏆', canvas.width / 2, 280);
    
    let yPos = 360;
    calculations.top5Performers.forEach((student, idx) => {
      // Background box for each performer
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(80, yPos - 50, canvas.width - 160, 120);
      
      // Rank medal
      const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
      ctx.font = 'bold 50px Arial';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(medals[idx], 120, yPos);
      
      // Student name
      ctx.font = 'bold 35px Arial';
      ctx.fillText(student.name, 200, yPos - 10);
      
      // Score
      ctx.font = 'bold 40px Arial';
      ctx.fillStyle = '#FCD34D';
      ctx.textAlign = 'right';
      ctx.fillText(`${student.grandTotal}`, canvas.width - 120, yPos);
      
      // Team badge
      ctx.font = '28px Arial';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(student.team, canvas.width - 120, yPos + 30);
      
      yPos += 140;
    });
    
    // Team Rankings Section
    yPos += 60;
    ctx.font = 'bold 50px Arial';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('TEAM RANKINGS', canvas.width / 2, yPos);
    
    yPos += 80;
    const teamColorMap = {
      ZAZEN: '#EF4444',
      DOZEN: '#3B82F6',
      ROSEN: '#10B981',
      WEZEN: '#EAB308'
    };
    
    Object.entries(calculations.teamStats)
      .sort((a, b) => a[1].rank - b[1].rank)
      .forEach(([team, stats]) => {
        // Team box
        ctx.fillStyle = teamColorMap[team];
        ctx.fillRect(140, yPos - 50, canvas.width - 280, 100);
        
        // Team name and rank
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`#${stats.rank} ${team}`, 180, yPos);
        
        // Total score
        ctx.font = 'bold 45px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`${stats.combinedTotal}`, canvas.width - 180, yPos);
        
        yPos += 120;
      });
    
    // Footer
    ctx.font = '30px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.textAlign = 'center';
    ctx.fillText('Excellence in Academic Competition', canvas.width / 2, canvas.height - 60);
    
    // Download
    const link = document.createElement('a');
    link.download = 'KAIZEN_2025_Poster.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const Dashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">KAIZEN 2025</h1>
            <p className="text-purple-100 text-lg">Live Evaluation Dashboard</p>
          </div>
          <Trophy className="w-20 h-20 opacity-80" />
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={downloadExcel}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition-all"
        >
          <Download className="w-5 h-5" />
          Download Excel Report
        </button>
        <button
          onClick={generatePoster}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition-all"
        >
          <Image className="w-5 h-5" />
          Generate Results Poster
        </button>
      </div>

      <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xl">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
          <Star className="w-8 h-8" />
          Top 5 Performers
        </h2>
        <div className="space-y-3">
          {calculations.top5Performers.map((student, idx) => (
            <div key={student.name} className="bg-white bg-opacity-10 rounded-lg p-4 flex items-center justify-between backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <span className="text-3xl">
                  {idx === 0 && '🥇'}
                  {idx === 1 && '🥈'}
                  {idx === 2 && '🥉'}
                  {idx === 3 && '4️⃣'}
                  {idx === 4 && '5️⃣'}
                </span>
                <div>
                  <p className="font-bold text-lg">{student.name}</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${teamColors[student.team].badge} text-white`}>
                    {student.team}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-yellow-300">{student.grandTotal}</p>
                <p className="text-sm text-purple-200">Total Score</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl p-6 text-white shadow-xl">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
          <Trophy className="w-8 h-8" />
          Team Champions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['ZAZEN', 'DOZEN', 'ROSEN', 'WEZEN'].map(team => {
            const topper = calculations.teamToppers[team];
            const colors = teamColors[team];
            return (
              <div key={team} className={`${colors.bg} border-3 ${colors.border} rounded-xl p-5 shadow-lg`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`${colors.badge} text-white w-10 h-10 rounded-full flex items-center justify-center font-bold`}>
                    👑
                  </div>
                  <h3 className={`text-xl font-bold ${colors.text}`}>{team} Team Topper</h3>
                </div>
                {topper && (
                  <div className="bg-white rounded-lg p-4">
                    <p className={`font-bold text-lg ${colors.text} mb-2`}>{topper.name}</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">Quiz: {topper.qTotal}</p>
                        <p className="text-sm text-gray-600">Exam: {topper.examTotal}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-3xl font-bold ${colors.text}`}>{topper.grandTotal}</p>
                        <p className="text-xs text-gray-500">Rank #{topper.rank}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['ZAZEN', 'DOZEN', 'ROSEN', 'WEZEN'].map(team => {
          const stats = calculations.teamStats[team];
          const colors = teamColors[team];
          return (
            <div key={team} className={`${colors.bg} border-4 ${colors.border} rounded-2xl p-6 shadow-lg`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`${colors.badge} text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl`}>
                    #{stats.rank}
                  </div>
                  <h2 className={`text-2xl font-bold ${colors.text}`}>{team} Team</h2>
                </div>
                <Users className={`w-8 h-8 ${colors.text}`} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Combined Total</p>
                  <p className={`text-3xl font-bold ${colors.text}`}>{stats.combinedTotal}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Average/Student</p>
                  <p className={`text-3xl font-bold ${colors.text}`}>{stats.average}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Quiz Marks</p>
                  <p className={`text-2xl font-bold ${colors.text}`}>{stats.qTotal}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Exam Marks</p>
                  <p className={`text-2xl font-bold ${colors.text}`}>{stats.examTotal}</p>
                </div>
              </div>
              <div className="mt-4 bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Team Size: <span className="font-bold">{stats.students} students</span></p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const DataInput = () => {
    const [selectedTeam, setSelectedTeam] = useState('ZAZEN');
    
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            Data Input Control Panel
          </h2>
          <p className="text-gray-600 mb-4">Controllers: MUHAMMAD HISHAM & MUHAMMAD SHANID</p>
          
          <div className="flex gap-2 mb-6">
            {['ZAZEN', 'DOZEN', 'ROSEN', 'WEZEN'].map(team => (
              <button
                key={team}
                onClick={() => setSelectedTeam(team)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedTeam === team
                    ? `${teamColors[team].badge} text-white shadow-lg scale-105`
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {team} Team
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="sticky left-0 bg-gray-100 p-3 text-left font-bold border-r-2 border-gray-300">Student Name</th>
                  {subjects.map(subject => (
                    <th key={subject} colSpan={2} className="p-3 text-center border-l border-gray-300">
                      <div className="font-bold">{subject}</div>
                      <div className="text-xs text-gray-600 flex justify-around mt-1">
                        <span>Q</span>
                        <span>Exam</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teams[selectedTeam].map((student, idx) => (
                  <tr key={student} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="sticky left-0 bg-inherit p-3 font-medium border-r-2 border-gray-300">{student}</td>
                    {subjects.map(subject => (
                      <React.Fragment key={subject}>
                        <td className="p-2 border-l border-gray-200">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={scores[student][subject].Q}
                            onChange={(e) => updateScore(student, subject, 'Q', e.target.value)}
                            className="w-full p-2 border rounded text-center focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={scores[student][subject].Exam}
                            onChange={(e) => updateScore(student, subject, 'Exam', e.target.value)}
                            className="w-full p-2 border rounded text-center focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </td>
                      </React.Fragment>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const StudentTotals = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-indigo-600" />
          Student Performance Analysis
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-3 text-left font-bold">Rank</th>
                <th className="p-3 text-left font-bold">Student Name</th>
                <th className="p-3 text-left font-bold">Team</th>
                <th className="p-3 text-right font-bold">Q Total</th>
                <th className="p-3 text-right font-bold">Exam Total</th>
                <th className="p-3 text-right font-bold">Grand Total</th>
              </tr>
            </thead>
            <tbody>
              {calculations.studentData.map((student, idx) => (
                <tr key={student.name} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${idx < 5 ? 'font-bold' : ''}`}>
                  <td className="p-3">
                    {idx === 0 && <span className="text-2xl">🥇</span>}
                    {idx === 1 && <span className="text-2xl">🥈</span>}
                    {idx === 2 && <span className="text-2xl">🥉</span>}
                    {idx === 3 && <span className="text-2xl">4️⃣</span>}
                    {idx === 4 && <span className="text-2xl">5️⃣</span>}
                    {idx > 4 && <span className="text-gray-600">{student.rank}</span>}
                  </td>
                  <td className="p-3">{student.name}</td>
                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${teamColors[student.team].badge}`}>
                      {student.team}
                    </span>
                  </td>
                  <td className="p-3 text-right">{student.qTotal}</td>
                  <td className="p-3 text-right">{student.examTotal}</td>
                  <td className="p-3 text-right text-lg font-bold text-indigo-600">{student.grandTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg mb-6 p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeView === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Trophy className="w-5 h-5" />
              Team Dashboard
            </button>
            <button
              onClick={() => setActiveView('input')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeView === 'input'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Data Input
            </button>
            <button
              onClick={() => setActiveView('totals')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                activeView === 'totals'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Award className="w-5 h-5" />
              Student Totals
            </button>
          </div>
        </div>

        {activeView === 'dashboard' && <Dashboard />}
        {activeView === 'input' && <DataInput />}
        {activeView === 'totals' && <StudentTotals />}
      </div>
    </div>
  );
};

export default KaizenFestApp;