"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type Rating = {
  id: string;
  clientId: string | number;
  value: "sad" | "happy" | "excited";
  note?: string;
  createdAt: string; // ISO
};

interface FeedbackStreamProps {
  ratings: Rating[];
}

const getRatingIcon = (value: string) => {
  switch (value) {
    case "excited": return "😊";
    case "happy": return "🙂";
    case "sad": return "😞";
    default: return "—";
  }
};

const getRatingColor = (value: string) => {
  switch (value) {
    case "excited": return "text-green-600 dark:text-green-400";
    case "happy": return "text-blue-600 dark:text-blue-400";
    case "sad": return "text-red-600 dark:text-red-400";
    default: return "text-gray-600 dark:text-gray-400";
  }
};

export default function FeedbackStream({ ratings }: FeedbackStreamProps) {
  const sortedRatings = [...ratings].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      {sortedRatings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="text-muted-foreground">
              <div className="text-4xl mb-4">💬</div>
              <div className="text-lg font-medium">No feedback yet</div>
              <div className="text-sm">Client feedback will appear here when available</div>
            </div>
          </CardContent>
        </Card>
      ) : (
        sortedRatings.map((rating) => (
          <Card key={rating.id} className="border-l-4 border-l-muted">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className={`text-3xl ${getRatingColor(rating.value)}`}>
                  {getRatingIcon(rating.value)}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium capitalize ${getRatingColor(rating.value)}`}>
                      {rating.value}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatTimestamp(rating.createdAt)}
                    </span>
                  </div>
                  {rating.note && (
                    <p className="text-sm text-foreground leading-relaxed">
                      {rating.note}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}