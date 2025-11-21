import { useState } from "react";
import { User, Mail, Calendar, Settings, LogOut, Edit2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

const UserProfile = () => {
  const [isEditing, setIsEditing] = useState(false);

  // Mock user data - replace with actual auth data
  const user = {
    name: "John Doe",
    email: "john.doe@example.com",
    joinDate: "January 2024",
    avatar: "",
  };

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-background to-muted/20">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-3xl font-bold">My Profile</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
                className="hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                {isEditing ? "Cancel" : "Edit Profile"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Avatar Section */}
              <div className="relative group">
                <Avatar className="w-32 h-32 border-4 border-primary/20 group-hover:border-primary transition-all duration-300 group-hover:scale-105">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-4xl bg-gradient-to-br from-primary/20 to-accent/20">
                    {user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                    <span className="text-white text-sm">Change Photo</span>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 space-y-4 text-center md:text-left">
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                    {user.name}
                  </h2>
                  <p className="text-muted-foreground mt-1">{user.email}</p>
                </div>

                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors duration-300">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className="text-sm">Joined {user.joinDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Details Card */}
        <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="group p-4 rounded-lg hover:bg-muted/50 transition-all duration-300 cursor-pointer">
                <label className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  Full Name
                </label>
                <p className="text-lg font-medium mt-1">{user.name}</p>
              </div>

              <Separator />

              <div className="group p-4 rounded-lg hover:bg-muted/50 transition-all duration-300 cursor-pointer">
                <label className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  Email Address
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4 text-primary" />
                  <p className="text-lg font-medium">{user.email}</p>
                </div>
              </div>

              <Separator />

              <div className="group p-4 rounded-lg hover:bg-muted/50 transition-all duration-300 cursor-pointer">
                <label className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  Member Since
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-primary" />
                  <p className="text-lg font-medium">{user.joinDate}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Card */}
        <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 justify-start hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <Settings className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Account Settings</div>
                <div className="text-xs opacity-70">Manage your preferences</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto py-4 justify-start hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <User className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Privacy Settings</div>
                <div className="text-xs opacity-70">Control your data</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto py-4 justify-start hover:bg-destructive hover:text-destructive-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg md:col-span-2"
            >
              <LogOut className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Log Out</div>
                <div className="text-xs opacity-70">Sign out of your account</div>
              </div>
            </Button>
          </CardContent>
        </Card>

        {/* Statistics Card */}
        <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
          <CardHeader>
            <CardTitle>Usage Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "PDFs Processed", value: "42" },
                { label: "Files Merged", value: "18" },
                { label: "Images Converted", value: "27" },
                { label: "QR Codes Created", value: "15" },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-gradient-to-br from-muted/50 to-muted/30 hover:from-primary/10 hover:to-accent/10 transition-all duration-300 hover:scale-105 cursor-pointer group"
                >
                  <div className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent group-hover:from-primary group-hover:to-accent transition-all">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground group-hover:text-foreground transition-colors mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserProfile;
