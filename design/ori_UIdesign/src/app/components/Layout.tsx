import { Outlet, Link, useLocation } from "react-router";
import { 
  Home, 
  BookOpen, 
  Brain, 
  BarChart3, 
  Settings as SettingsIcon,
  Library,
  MessageSquare 
} from "lucide-react";
import { useEffect } from "react";
import { initializeData } from "../utils/storage";

export function Layout() {
  const location = useLocation();
  
  useEffect(() => {
    initializeData();
  }, []);

  const navItems = [
    { path: "/", label: "主页", icon: Home },
    { path: "/learn", label: "学习", icon: BookOpen },
    { path: "/review", label: "复习", icon: Brain },
    { path: "/theater", label: "剧本", icon: MessageSquare },
    { path: "/statistics", label: "统计", icon: BarChart3 },
    { path: "/library", label: "词库", icon: Library },
    { path: "/settings", label: "设置", icon: SettingsIcon },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-blue-600">智能单词本</h1>
          <p className="text-sm text-gray-500 mt-1">AI驱动的词汇学习</p>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center">
            © 2026 智能单词本
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}