import { Button } from "./ui/button";
import { LogOut, User } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";

export const Header = ({ user, onLogout }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2 text-center">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-primary">
            TodoX
          </h1>
          <p className="text-muted-foreground">
            Khong co viec gi kho
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <NotificationDropdown />
            <div className="flex items-center gap-2 px-3 py-2 text-sm bg-white rounded-lg shadow-sm">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{user.fullName}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="text-muted-foreground hover:text-red-600"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Đăng xuất
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
