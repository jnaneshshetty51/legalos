export const riskClass = (r: "Low" | "Medium" | "High" | string) => {
  switch (r) {
    case "High":
      return "text-destructive bg-destructive/10 border-destructive/20";
    case "Medium":
      return "text-warning bg-warning/10 border-warning/20";
    case "Low":
    default:
      return "text-success bg-success/10 border-success/20";
  }
};

export const riskDotClass = (r: "Low" | "Medium" | "High" | string) => {
  switch (r) {
    case "High":
      return "bg-destructive";
    case "Medium":
      return "bg-warning";
    case "Low":
    default:
      return "bg-success";
  }
};

export const statusClass = (s: string) => {
  switch (s) {
    case "Active":
    case "Signed":
      return "bg-success/10 text-success border-success/20";
    case "In Review":
    case "Pending":
      return "bg-primary/10 text-primary border-primary/20";
    case "Expiring":
      return "bg-warning/10 text-warning border-warning/20";
    case "Overdue":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "Draft":
    case "Upcoming":
    default:
      return "bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20";
  }
};
