import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  showPresets?: boolean;
  customPresets?: Array<{
    label: string;
    value: DateRange;
  }>;
}

interface CalendarDateRange {
  from?: Date;
  to?: Date;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  label = "Date Range",
  placeholder = "Pick a date range",
  className = "",
  disabled = false,
  showPresets = true,
  customPresets,
}) => {
  const [open, setOpen] = useState(false);
  const getDefaultPresets = () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const last7Days = new Date(today);
    last7Days.setDate(last7Days.getDate() - 7);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    return [
      { label: "Today", value: { from: today, to: today } },
      { label: "Yesterday", value: { from: yesterday, to: yesterday } },
      { label: "Last 7 Days", value: { from: last7Days, to: today } },
      { label: "This Month", value: { from: thisMonth, to: today } },
    ];
  };

  const presets = customPresets || getDefaultPresets();

  const handlePresetSelect = (presetValue: DateRange) => {
    onChange(presetValue);
    setOpen(false); // Close popover when preset is selected
  };

  const handleCustomRange = () => {
    onChange({ from: undefined, to: undefined });
  };

  const handleDateSelect = (range: CalendarDateRange | undefined) => {
    const newRange: DateRange = {
      from: range?.from,
      to: range?.to,
    };
    onChange(newRange);
    // Close popover when both dates are selected
    if (newRange.from && newRange.to) {
      setOpen(false);
    }
  };

  const formatDateRange = () => {
    if (value.from) {
      if (value.to) {
        return `${format(value.from, "LLL dd, y")} - ${format(
          value.to,
          "LLL dd, y"
        )}`;
      }
      return format(value.from, "LLL dd, y");
    }
    return placeholder;
  };

  return (
    <div className={`w-full ${className}`}>
      {label && <Label className="text-sm mb-1">{label}</Label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal rounded-md hover:text-muted-foreground",
              !value.from && !value.to && "text-muted-foreground"
            )}
            disabled={disabled}
          >
            <Calendar className="mr-2 h-4 w-4" />
            {formatDateRange()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex flex-col md:flex-row">
            {/* Preset Options Sidebar */}
            {showPresets && (
              <div className="w-full md:w-36 shrink-0 p-3 border-b md:border-b-0 md:border-r bg-gray-50">
                <div className="flex flex-row md:flex-col space-x-1 md:space-x-0 md:space-y-1 overflow-x-auto md:overflow-x-visible">
                  {presets.map((preset, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="min-w-max md:w-full justify-start text-left h-8 px-2"
                      onClick={() => handlePresetSelect(preset.value)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden md:flex min-w-max w-full justify-start text-left h-8 px-2"
                    onClick={handleCustomRange}
                  >
                    Custom Range
                  </Button>
                </div>
              </div>
            )}
            {/* Calendar */}
            <div className="overflow-x-auto">
              <CalendarComponent
                mode="range"
                defaultMonth={value.from}
                selected={value}
                onSelect={handleDateSelect}
                numberOfMonths={2}
                className="border-0"
                style={{
                  display: "flex",
                  flexDirection: "row",
                  width: "100%",
                  minWidth: "min-content",
                }}
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DateRangePicker;
