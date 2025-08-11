"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SuccessPlanCardProps {
  startDate: string;
  endDate: string;
  owner: string;
}

export default function SuccessPlanCard({ startDate, endDate, owner }: SuccessPlanCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Success Plan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Start Date</div>
            <div className="font-medium">{formatDate(startDate)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">End Date</div>
            <div className="font-medium">{formatDate(endDate)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Owner</div>
            <div className="font-medium">{owner}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}