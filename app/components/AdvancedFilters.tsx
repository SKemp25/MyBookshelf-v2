"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Filter, X, Plus, ChevronDown, ChevronUp } from "lucide-react"
import type { Book, Author, AdvancedFilterState } from "../lib/types"

// Define AdvancedFiltersProps interface directly in this file
interface AdvancedFiltersProps {
  filters: AdvancedFilterState
  onFiltersChange: (filters: AdvancedFilterState) => void
  books: Book[]
  authors: Author[]
}

export const defaultAdvancedFilters: AdvancedFilterState = {
  includeAllPublications: false,
  singleAuthorOnly: false,
  hasDescription: false,
  seriesOnly: false,
  readingStatus: "all",
  genre: "all",
  yearRange: {
    start: (new Date().getFullYear() - 10).toString(),
    end: "",
  },
  minPages: "",
  hasCover: false,
  titleContains: "",
  excludeWords: [],
}

export default function AdvancedFilters({ filters, onFiltersChange, books, authors }: AdvancedFiltersProps) {
  const [newExcludeWord, setNewExcludeWord] = useState("")
  const [isCollapsed, setIsCollapsed] = useState(true)

  const updateFilter = (key: keyof AdvancedFilterState, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  const updateYearRange = (key: "start" | "end", value: string) => {
    onFiltersChange({
      ...filters,
      yearRange: {
        ...filters.yearRange,
        [key]: value,
      },
    })
  }

  const addExcludeWord = () => {
    if (newExcludeWord.trim() && !filters.excludeWords.includes(newExcludeWord.trim().toLowerCase())) {
      onFiltersChange({
        ...filters,
        excludeWords: [...filters.excludeWords, newExcludeWord.trim().toLowerCase()],
      })
      setNewExcludeWord("")
    }
  }

  const removeExcludeWord = (word: string) => {
    onFiltersChange({
      ...filters,
      excludeWords: filters.excludeWords.filter((w) => w !== word),
    })
  }

  const resetFilters = () => {
    onFiltersChange(defaultAdvancedFilters)
  }

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === "yearRange") {
      const range = value as { start: string; end: string }
      return range.start !== "" || range.end !== ""
    }
    if (key === "excludeWords") {
      return (value as string[]).length > 0
    }
    if (typeof value === "boolean") {
      return value === true
    }
    if (typeof value === "string") {
      return value !== "" && value !== "all"
    }
    return false
  }).length

  return (
    <Card className="bg-white border-orange-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 h-5 w-5 text-orange-600 hover:text-orange-800"
            >
              {isCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            </Button>
            <Filter className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-700">Advanced Filters</span>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </div>
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-orange-600 hover:text-orange-800 h-5 px-2 text-xs"
            >
              <X className="w-3 h-3 mr-1" />
              Reset
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      {!isCollapsed && (
        <CardContent className="space-y-4 pt-0">
          {/* Publication Settings */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-orange-800">Publication Settings</h4>

            <div className="flex items-center justify-between">
              <Label htmlFor="include-all" className="text-sm text-orange-700">
                Include all publications (not just Penguin)
              </Label>
              <Switch
                id="include-all"
                checked={filters.includeAllPublications}
                onCheckedChange={(checked) => updateFilter("includeAllPublications", checked)}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="single-author" className="text-sm text-orange-700">
                Single author only
              </Label>
              <Switch
                id="single-author"
                checked={filters.singleAuthorOnly}
                onCheckedChange={(checked) => updateFilter("singleAuthorOnly", checked)}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="has-description" className="text-sm text-orange-700">
                Has description
              </Label>
              <Switch
                id="has-description"
                checked={filters.hasDescription}
                onCheckedChange={(checked) => updateFilter("hasDescription", checked)}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="series-only" className="text-sm text-orange-700">
                Series books only
              </Label>
              <Switch
                id="series-only"
                checked={filters.seriesOnly}
                onCheckedChange={(checked) => updateFilter("seriesOnly", checked)}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="has-cover" className="text-sm text-orange-700">
                Has cover image
              </Label>
              <Switch
                id="has-cover"
                checked={filters.hasCover}
                onCheckedChange={(checked) => updateFilter("hasCover", checked)}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>
          </div>

          {/* Reading Status */}
          <div className="space-y-2">
            <Label className="text-sm text-orange-700">Reading Status</Label>
            <Select value={filters.readingStatus} onValueChange={(value) => updateFilter("readingStatus", value)}>
              <SelectTrigger className="border-orange-200 focus:border-orange-400 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All books</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="unread">Unread</SelectItem>
                <SelectItem value="want-to-read">Want to read</SelectItem>
                <SelectItem value="dont-want">Don't want</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Genre Filter */}
          <div className="space-y-2">
            <Label className="text-sm text-orange-700">Genre</Label>
            <Select value={filters.genre} onValueChange={(value) => updateFilter("genre", value)}>
              <SelectTrigger className="border-orange-200 focus:border-orange-400 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                <SelectItem value="Fiction">Fiction</SelectItem>
                <SelectItem value="Non-Fiction">Non-Fiction</SelectItem>
                <SelectItem value="Biography/Autobiography">Biography/Autobiography</SelectItem>
                <SelectItem value="Mystery/Thriller">Mystery/Thriller</SelectItem>
                <SelectItem value="Romance">Romance</SelectItem>
                <SelectItem value="Science Fiction">Science Fiction</SelectItem>
                <SelectItem value="Fantasy">Fantasy</SelectItem>
                <SelectItem value="Historical Fiction">Historical Fiction</SelectItem>
                <SelectItem value="Literary Fiction">Literary Fiction</SelectItem>
                <SelectItem value="Poetry">Poetry</SelectItem>
                <SelectItem value="Drama/Plays">Drama/Plays</SelectItem>
                <SelectItem value="Philosophy">Philosophy</SelectItem>
                <SelectItem value="History">History</SelectItem>
                <SelectItem value="Science">Science</SelectItem>
                <SelectItem value="Self-Help">Self-Help</SelectItem>
                <SelectItem value="Travel">Travel</SelectItem>
                <SelectItem value="Cooking">Cooking</SelectItem>
                <SelectItem value="Art/Design">Art/Design</SelectItem>
                <SelectItem value="Religion/Spirituality">Religion/Spirituality</SelectItem>
                <SelectItem value="Politics">Politics</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Year Range */}
          <div className="space-y-2">
            <Label className="text-sm text-orange-700">Publication Year Range</Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="year-start" className="text-xs text-orange-600">
                  From
                </Label>
                <Input
                  id="year-start"
                  type="number"
                  placeholder="1900"
                  value={filters.yearRange.start}
                  onChange={(e) => updateYearRange("start", e.target.value)}
                  className="border-orange-200 focus:border-orange-400 h-8 text-sm"
                />
              </div>
              <div>
                <Label htmlFor="year-end" className="text-xs text-orange-600">
                  To (today: {new Date().getFullYear()}, future dates allowed)
                </Label>
                {/* Fixed the To date field to work properly with arrows */}
                <Input
                  id="year-end"
                  type="number"
                  placeholder={(new Date().getFullYear() + 1).toString()}
                  value={filters.yearRange.end || (new Date().getFullYear() + 1).toString()}
                  onChange={(e) => updateYearRange("end", e.target.value)}
                  onFocus={(e) => {
                    // If field is empty, set it to next year so arrows work properly
                    if (!e.target.value) {
                      updateYearRange("end", (new Date().getFullYear() + 1).toString())
                    }
                  }}
                  min="1900"
                  max="2050"
                  step="1"
                  className="border-orange-200 focus:border-orange-400 h-8 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Minimum Pages */}
          <div className="space-y-2">
            <Label htmlFor="min-pages" className="text-sm text-orange-700">
              Minimum Pages
            </Label>
            <Input
              id="min-pages"
              type="number"
              placeholder="0"
              value={filters.minPages}
              onChange={(e) => updateFilter("minPages", e.target.value)}
              className="border-orange-200 focus:border-orange-400 h-8 text-sm"
            />
          </div>

          {/* Title Contains */}
          <div className="space-y-2">
            <Label htmlFor="title-contains" className="text-sm text-orange-700">
              Title Contains
            </Label>
            <Input
              id="title-contains"
              placeholder="Search in titles..."
              value={filters.titleContains}
              onChange={(e) => updateFilter("titleContains", e.target.value)}
              className="border-orange-200 focus:border-orange-400 h-8 text-sm"
            />
          </div>

          {/* Exclude Words */}
          <div className="space-y-2">
            <Label className="text-sm text-orange-700">Exclude Words from Titles</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Word to exclude..."
                value={newExcludeWord}
                onChange={(e) => setNewExcludeWord(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addExcludeWord()}
                className="border-orange-200 focus:border-orange-400 h-8 text-sm"
              />
              <Button
                onClick={addExcludeWord}
                disabled={!newExcludeWord.trim()}
                size="sm"
                className="bg-orange-500 hover:bg-orange-600 h-8 px-3"
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>
            {filters.excludeWords.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {filters.excludeWords.map((word) => (
                  <Badge key={word} variant="secondary" className="bg-red-100 text-red-800 border-red-200 text-xs">
                    {word}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExcludeWord(word)}
                      className="ml-1 h-3 w-3 p-0 hover:bg-red-200"
                    >
                      <X className="w-2 h-2" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
