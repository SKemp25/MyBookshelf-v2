"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Menu, X, User, BookOpen, ChevronDown, ChevronUp, Download } from "lucide-react"
import AuthorManager from "./components/AuthorManager"
import BookFilters from "./components/BookFilters"
import BookGrid from "./components/BookGrid"
import SettingsPanel from "./components/SettingsPanel"
import BookRecommendations from "./components/BookRecommendations"
import AccountManager from "./components/AccountManager"
import { defaultAdvancedFilters } from "./components/AdvancedFilters"
import type { Author, Book, ReadingPlatform, Friend, AdvancedFilterState } from "./lib/types"

export default function Home() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([])
  const [sortBy, setSortBy] = useState("newest")
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilterState>(defaultAdvancedFilters)
  const [readBooks, setReadBooks] = useState<Set<string>>(new Set())
  const [wantToReadBooks, setWantToReadBooks] = useState<Set<string>>(new Set())
  const [dontWantBooks, setDontWantBooks] = useState<Set<string>>(new Set())
  const [platforms, setPlatforms] = useState<ReadingPlatform[]>([
    { name: "Kindle", url: "https://kindle.amazon.com", enabled: true },
    { name: "Audible", url: "https://audible.com", enabled: false },
    { name: "Books", url: "https://books.google.com", enabled: false },
    { name: "Library", url: "https://worldcat.org", enabled: false },
  ])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState("")
  const [user, setUser] = useState({
    name: "My Bookshelf",
    email: "",
    phone: "",
    location: "",
    preferredLanguages: ["en"],
    preferredGenres: [],
    preferredAgeRange: [],
    settings: {
      defaultLanguage: "en",
      preferredPlatforms: ["Kindle"],
      readingMethods: ["Print Books", "E-books", "Audiobooks"],
    },
  })
  const [isProfileCollapsed, setIsProfileCollapsed] = useState(true) // Start collapsed
  const [isAuthorsCollapsed, setIsAuthorsCollapsed] = useState(false)
  const [isRecommendationsCollapsed, setIsRecommendationsCollapsed] = useState(false)
  const [showUpcomingReleases, setShowUpcomingReleases] = useState(false)
  const [friends, setFriends] = useState<Friend[]>([])
  const [sharedBooks, setSharedBooks] = useState<Set<string>>(new Set())
  const [showSettings, setShowSettings] = useState(false)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

  // Initialize advanced filters with user's preferred genre
  useEffect(() => {
    if (user.preferredGenres && user.preferredGenres.length > 0) {
      setAdvancedFilters((prev) => ({
        ...prev,
        genre: user.preferredGenres[0], // Set first preferred genre as default
      }))
    }
  }, [user.preferredGenres])

  // Load saved data on component mount
  useEffect(() => {
    const savedData = localStorage.getItem("personal_bookshelf")
    if (savedData) {
      const data = JSON.parse(savedData)
      setAuthors(data.authors || [])
      setBooks(data.books || [])
      setReadBooks(new Set(data.readBooks || []))
      setWantToReadBooks(new Set(data.wantToReadBooks || []))
      setDontWantBooks(new Set(data.dontWantBooks || []))
      setUser(data.user || user)
      setPlatforms(data.platforms || platforms)
      setFriends(data.friends || [])
      setSharedBooks(new Set(data.sharedBooks || []))
    }
  }, [])

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      // Load user-specific preferences based on their email
      const userPrefsKey = `bookshelf_user_${currentUser.trim()}`
      const userPrefs = JSON.parse(localStorage.getItem(userPrefsKey) || "{}")

      console.log("=== EMAIL DEBUG ===")
      console.log("Loading user preferences for:", currentUser)
      console.log("User preferences found:", userPrefs)
      console.log("currentUser value:", currentUser)
      console.log("userPrefs.fullName:", userPrefs.fullName)

      setUser((prevUser) => ({
        ...prevUser,
        name: userPrefs.fullName || prevUser.name, // Keep existing name if no fullName in prefs
        email: currentUser, // Force email to be currentUser (should be email address)
        phone: userPrefs.phone || prevUser.phone,
        location: userPrefs.location || prevUser.location,
        preferredLanguages: userPrefs.preferredLanguages || prevUser.preferredLanguages,
        preferredGenres: userPrefs.preferredGenres || prevUser.preferredGenres,
        readingMethod: userPrefs.readingMethod || prevUser.settings.readingMethods,
        ageRange: userPrefs.ageRange || userPrefs.preferredAgeRange || prevUser.preferredAgeRange,
      }))

      console.log("Setting user state:")
      console.log("- name:", user.name)
      console.log("- email:", user.email)
      console.log("=== END EMAIL DEBUG ===")

      if (userPrefs.dontWantBooks) {
        setDontWantBooks(new Set(userPrefs.dontWantBooks))
      }
    }
  }, [isLoggedIn, currentUser])

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      const userPrefsKey = `bookshelf_user_${currentUser.trim()}`
      const existingPrefs = JSON.parse(localStorage.getItem(userPrefsKey) || "{}")
      const updatedPrefs = {
        ...existingPrefs,
        dontWantBooks: Array.from(dontWantBooks),
      }
      localStorage.setItem(userPrefsKey, JSON.stringify(updatedPrefs))
    }
  }, [dontWantBooks, isLoggedIn, currentUser])

  // Save authors to localStorage whenever authors change
  useEffect(() => {
    const dataToSave = {
      authors,
      books,
      readBooks: Array.from(readBooks),
      wantToReadBooks: Array.from(wantToReadBooks),
      dontWantBooks: Array.from(dontWantBooks),
      user,
      platforms,
      friends,
      sharedBooks: Array.from(sharedBooks),
      lastUpdated: new Date().toISOString(),
    }
    localStorage.setItem("personal_bookshelf", JSON.stringify(dataToSave))
  }, [authors, books, readBooks, wantToReadBooks, dontWantBooks, user, platforms, friends, sharedBooks])

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === "accepted") {
        setShowInstallPrompt(false)
      }
      setDeferredPrompt(null)
    }
  }

  const handleBooksFound = (books: any[], title: string) => {
    console.log("Books found:", books.length, "for:", title)
    // Remove duplicates based on book ID or title+author combination
    setBooks((prevBooks) => {
      const existingIds = new Set(prevBooks.map((book) => book.id))
      const existingTitleAuthor = new Set(prevBooks.map((book) => `${book.title}-${book.authors?.[0] || ""}`))

      const newBooks = books.filter((book) => {
        const titleAuthor = `${book.title}-${book.authors?.[0] || ""}`
        return !existingIds.has(book.id) && !existingTitleAuthor.has(titleAuthor)
      })

      return [...prevBooks, ...newBooks]
    })
  }

  const handleAddFriend = (friend: Friend) => {
    setFriends([...friends, friend])
  }

  const handleRemoveFriend = (friendId: string) => {
    setFriends(friends.filter((f) => f.id !== friendId))
  }

  const handleBookShared = (bookId: string, friendName: string, bookTitle: string) => {
    // Mark book as shared
    setSharedBooks((prev) => new Set([...prev, bookId]))

    // Add friend if not already in list
    const existingFriend = friends.find((f) => f.name === friendName)
    if (!existingFriend) {
      const newFriend: Friend = {
        id: Date.now().toString(),
        name: friendName,
        addedAt: new Date().toISOString(),
        lastRecommendation: bookTitle,
        booksInCommon: 1,
      }
      setFriends([...friends, newFriend])
    } else {
      // Update existing friend's last recommendation
      setFriends(
        friends.map((f) =>
          f.id === existingFriend.id
            ? { ...f, lastRecommendation: bookTitle, booksInCommon: (f.booksInCommon || 0) + 1 }
            : f,
        ),
      )
    }
  }

  // Filtering logic
  const filteredBooks = books.filter((book) => {
    if (dontWantBooks.has(book.id)) {
      return false
    }

    // Language filter - apply user's preferred languages
    if (user.preferredLanguages && user.preferredLanguages.length > 0) {
      const bookLanguage = book.language || "en" // Default to English if no language specified
      const hasMatchingLanguage = user.preferredLanguages.some((preferredLang) => {
        // Handle both full language codes (en-US) and short codes (en)
        const shortBookLang = bookLanguage.toLowerCase().substring(0, 2)
        const shortPreferredLang = preferredLang.toLowerCase().substring(0, 2)
        return shortBookLang === shortPreferredLang
      })

      if (!hasMatchingLanguage) return false
    }

    // Age range filter - apply user's preferred age range as default filter
    const userAgeRanges = user.ageRange || user.preferredAgeRange || []
    if (userAgeRanges && userAgeRanges.length > 0) {
      const hasMatchingAgeRange = userAgeRanges.some((ageRange) => {
        // If book has no categories, default to Adult unless it's clearly for children
        if (!book.categories || book.categories.length === 0) {
          // Check title and description for child-specific indicators
          const bookText = `${book.title} ${book.description || ""}`.toLowerCase()
          const isChildrensBook = /\b(children|kids|picture book|early reader|bedtime|nursery)\b/.test(bookText)

          if (isChildrensBook) {
            return ageRange === "Children's" || ageRange === "Middle Grade"
          }
          // Default to Adult for books without clear age indicators
          return ageRange === "Adult"
        }

        // Map age ranges to common category keywords (expanded and more flexible)
        const ageRangeKeywords = {
          Adult: [
            "fiction",
            "literature",
            "adult",
            "general",
            "biography",
            "history",
            "science",
            "business",
            "self-help",
            "romance",
            "mystery",
            "thriller",
          ],
          "Young Adult": ["young adult", "ya", "teen", "teenage", "coming of age", "high school"],
          "Middle Grade": ["middle grade", "children", "juvenile", "ages 8", "ages 9", "ages 10", "ages 11", "ages 12"],
          "Children's": [
            "children",
            "picture book",
            "early reader",
            "juvenile",
            "ages 3",
            "ages 4",
            "ages 5",
            "ages 6",
            "ages 7",
            "bedtime",
          ],
          "New Adult": ["new adult", "college", "coming of age", "university", "first love"],
        }

        const keywords = ageRangeKeywords[ageRange] || []
        const categoryMatch = book.categories.some((category) =>
          keywords.some((keyword) => category.toLowerCase().includes(keyword.toLowerCase())),
        )

        // Also check title and description for age indicators
        const bookText = `${book.title} ${book.description || ""}`.toLowerCase()
        const textMatch = keywords.some((keyword) => bookText.includes(keyword.toLowerCase()))

        return categoryMatch || textMatch
      })

      if (!hasMatchingAgeRange) return false
    }

    // Author filter - improved logic
    if (selectedAuthors.length > 0) {
      const hasMatchingAuthor = selectedAuthors.some((authorId) => {
        // Direct authorId match
        if (book.authorId === authorId) return true

        // Find author by ID and check name match
        const author = authors.find((a) => a.id === authorId)
        if (!author) return false

        // Check if book authors include the selected author name
        return book.authors?.some((bookAuthor) => {
          const normalizedBookAuthor = bookAuthor.toLowerCase().trim()
          const normalizedAuthorName = author.name.toLowerCase().trim()
          return (
            normalizedBookAuthor.includes(normalizedAuthorName) ||
            normalizedAuthorName.includes(normalizedBookAuthor) ||
            normalizedBookAuthor === normalizedAuthorName
          )
        })
      })
      if (!hasMatchingAuthor) return false
    }

    // Advanced filters
    if (
      advancedFilters.titleContains &&
      !book.title.toLowerCase().includes(advancedFilters.titleContains.toLowerCase())
    ) {
      return false
    }

    if (advancedFilters.excludeWords.some((word) => book.title.toLowerCase().includes(word))) {
      return false
    }

    if (advancedFilters.hasDescription && !book.description) {
      return false
    }

    if (advancedFilters.hasCover && !book.thumbnail) {
      return false
    }

    if (advancedFilters.singleAuthorOnly && book.authors && book.authors.length > 1) {
      return false
    }

    if (
      advancedFilters.minPages &&
      book.pageCount &&
      Number.parseInt(book.pageCount) < Number.parseInt(advancedFilters.minPages)
    ) {
      return false
    }

    if (advancedFilters.yearRange.start && book.publishedDate) {
      const bookYear = new Date(book.publishedDate).getFullYear()
      if (bookYear < Number.parseInt(advancedFilters.yearRange.start)) {
        return false
      }
    }

    if (advancedFilters.yearRange.end && book.publishedDate) {
      const bookYear = new Date(book.publishedDate).getFullYear()
      if (bookYear > Number.parseInt(advancedFilters.yearRange.end)) {
        return false
      }
    }

    // Genre filter implementation
    if (advancedFilters.genre && advancedFilters.genre !== "all") {
      if (
        !book.categories ||
        !book.categories.some(
          (category) =>
            category.toLowerCase().includes(advancedFilters.genre.toLowerCase()) ||
            advancedFilters.genre.toLowerCase().includes(category.toLowerCase()),
        )
      ) {
        return false
      }
    }

    // Reading status filter
    if (advancedFilters.readingStatus !== "all") {
      const bookId = book.id
      switch (advancedFilters.readingStatus) {
        case "read":
          if (!readBooks.has(bookId)) return false
          break
        case "unread":
          if (readBooks.has(bookId)) return false
          break
        case "want-to-read":
          if (!wantToReadBooks.has(bookId)) return false
          break
        case "dont-want":
          if (!dontWantBooks.has(bookId)) return false
          break
      }
    }

    return true
  })

  // Sorting logic
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.publishedDate || "").getTime() - new Date(a.publishedDate || "").getTime()
      case "oldest":
        return new Date(a.publishedDate || "").getTime() - new Date(b.publishedDate || "").getTime()
      case "title-asc":
        return a.title.localeCompare(b.title)
      case "title-desc":
        return b.title.localeCompare(a.title)
      case "author":
        const aAuthor = a.authors?.[0] || ""
        const bAuthor = b.authors?.[0] || ""
        return aAuthor.localeCompare(bAuthor)
      default:
        return 0
    }
  })

  const getUpcomingReleases = () => {
    const now = new Date()
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)

    console.log("=== UPCOMING RELEASES DEBUG ===")
    console.log("Current date:", now.toISOString())
    console.log("Three months from now:", threeMonthsFromNow.toISOString())
    console.log("Total books to check:", books.length)

    const upcomingBooks = books.filter((book) => {
      console.log(`\nChecking book: "${book.title}"`)
      console.log(`Raw publishedDate: "${book.publishedDate}"`)

      if (!book.publishedDate) {
        console.log("❌ No publishedDate")
        return false
      }

      let bookDate
      try {
        const dateStr = book.publishedDate.trim()

        if (dateStr.match(/^\d{4}$/)) {
          // Year only (e.g., "2025")
          bookDate = new Date(`${dateStr}-01-01`)
          console.log(`📅 Year only format: ${dateStr} -> ${bookDate.toISOString()}`)
        } else if (dateStr.match(/^\d{4}-\d{2}$/)) {
          // Year-month (e.g., "2025-09")
          bookDate = new Date(`${dateStr}-01`)
          console.log(`📅 Year-month format: ${dateStr} -> ${bookDate.toISOString()}`)
        } else if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
          // Full date (e.g., "2025-09-15")
          bookDate = new Date(dateStr)
          console.log(`📅 Full date format: ${dateStr} -> ${bookDate.toISOString()}`)
        } else {
          // Try parsing as-is
          bookDate = new Date(dateStr)
          console.log(`📅 Direct parse: ${dateStr} -> ${bookDate.toISOString()}`)
        }

        if (isNaN(bookDate.getTime())) {
          console.log("❌ Invalid date after parsing")
          return false
        }
      } catch (error) {
        console.log("❌ Date parsing error:", error)
        return false
      }

      const isUpcoming = bookDate >= now && bookDate <= threeMonthsFromNow
      console.log(`📊 Is upcoming? ${isUpcoming} (${bookDate.toDateString()})`)

      if (isUpcoming) {
        console.log(`✅ UPCOMING RELEASE FOUND: "${book.title}" by ${book.authors?.[0]} - ${bookDate.toDateString()}`)
      }

      return isUpcoming
    })

    console.log(`\n🎯 Total upcoming releases found: ${upcomingBooks.length}`)
    console.log("=== END DEBUG ===\n")

    return upcomingBooks
  }

  const upcomingReleases = getUpcomingReleases()

  const handleRecommendationBookClick = (book: Book) => {
    setBooks((prevBooks) => {
      const existingIds = new Set(prevBooks.map((b) => b.id))
      if (existingIds.has(book.id)) {
        return prevBooks
      }
      return [book, ...prevBooks]
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 to-orange-500">
      {showInstallPrompt && (
        <div className="fixed top-4 right-4 z-50">
          <Card className="shadow-lg border-orange-200 bg-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-orange-600" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">Install My Bookcase</p>
                  <p className="text-xs text-gray-600">Add to your home screen for quick access</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowInstallPrompt(false)}
                    className="border-2 border-black text-black hover:bg-black/10 font-bold"
                  >
                    Later
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleInstallClick}
                    className="bg-black text-white hover:bg-gray-800 font-bold border-2 border-black"
                  >
                    Install
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Header */}
      <header className="relative bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg overflow-hidden">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center relative z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white hover:bg-white/10 font-bold"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          <div className="flex items-center gap-4">
            <div className="bg-white border-4 border-black rounded-full px-8 py-3 shadow-lg">
              <h1 className="text-2xl font-black tracking-tight text-black uppercase">My Bookcase</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <AccountManager
              isLoggedIn={isLoggedIn}
              setIsLoggedIn={setIsLoggedIn}
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
            />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Sidebar */}
          <aside className={`md:col-span-1 space-y-6 ${isMobileMenuOpen ? "block" : "hidden md:block"}`}>
            {/* AUTHORS & BOOKS */}
            <Card className="shadow-xl border-2 border-black bg-white">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-black text-black flex items-center gap-2 tracking-tight uppercase">
                    <BookOpen className="w-5 h-5" />
                    AUTHORS & BOOKS
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAuthorsCollapsed(!isAuthorsCollapsed)}
                    className="text-black hover:bg-black hover:text-white h-auto p-2 border border-black font-bold"
                  >
                    {isAuthorsCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  </Button>
                </div>
                <Separator className="bg-black" />
              </CardHeader>

              {!isAuthorsCollapsed && (
                <CardContent className="space-y-4">
                  <AuthorManager
                    authors={authors}
                    setAuthors={setAuthors}
                    manualBooks={books}
                    setManualBooks={setBooks}
                    onBooksFound={handleBooksFound}
                  />
                </CardContent>
              )}
            </Card>

            {/* RECOMMENDATIONS */}
            {books.length > 0 && (readBooks.size > 0 || wantToReadBooks.size > 0) && (
              <Card className="shadow-xl border-2 border-black bg-white">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-black text-black flex items-center gap-2 uppercase">
                      <BookOpen className="w-5 h-5" />
                      RECOMMENDATIONS
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsRecommendationsCollapsed(!isRecommendationsCollapsed)}
                      className="text-black hover:bg-black hover:text-white h-auto p-2 border border-black font-bold"
                    >
                      {isRecommendationsCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <Separator className="bg-black" />
                </CardHeader>
                {!isRecommendationsCollapsed && (
                  <CardContent>
                    <BookRecommendations
                      books={books}
                      readBooks={readBooks}
                      wantToReadBooks={wantToReadBooks}
                      authors={authors}
                      user={user}
                      onBookClick={handleRecommendationBookClick}
                    />
                  </CardContent>
                )}
              </Card>
            )}

            <Card className="shadow-xl border-2 border-black bg-white">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-black text-black flex items-center gap-2 uppercase">
                    <User className="w-5 h-5" />
                    MY PREFERENCES
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsProfileCollapsed(!isProfileCollapsed)}
                    className="text-black hover:bg-black hover:text-white h-auto p-2 border border-black font-bold"
                  >
                    {isProfileCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  </Button>
                </div>
                <Separator className="bg-black" />
              </CardHeader>

              {!isProfileCollapsed && (
                <CardContent className="space-y-4">
                  {/* Account Information */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Account Information</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 space-y-3">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase">Full Name</Label>
                        <input
                          type="text"
                          value={user.name}
                          onChange={(e) => setUser({ ...user, name: e.target.value })}
                          placeholder="Enter your full name"
                          className="w-full px-3 py-2 text-sm border-2 border-black rounded font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase">Email Address</Label>
                        <input
                          type="email"
                          value={user.email}
                          onChange={(e) => setUser({ ...user, email: e.target.value })}
                          placeholder="Enter your email address"
                          className="w-full px-3 py-2 text-sm border-2 border-black rounded font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase">Phone</Label>
                        <input
                          type="tel"
                          value={user.phone}
                          onChange={(e) => setUser({ ...user, phone: e.target.value })}
                          placeholder="Enter your phone number"
                          className="w-full px-3 py-2 text-sm border-2 border-black rounded font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase">Location</Label>
                        <input
                          type="text"
                          value={user.location}
                          onChange={(e) => setUser({ ...user, location: e.target.value })}
                          placeholder="Enter your location"
                          className="w-full px-3 py-2 text-sm border-2 border-black rounded font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Language Preferences */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Preferred Languages</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                      <div className="grid grid-cols-1 gap-2">
                        {["English", "Spanish", "French", "German", "Italian", "Portuguese"].map((language) => (
                          <div key={language} className="flex items-center space-x-2">
                            <Checkbox
                              id={`lang-${language}`}
                              checked={
                                user.preferredLanguages?.includes(language.toLowerCase().substring(0, 2)) || false
                              }
                              onCheckedChange={(checked) => {
                                const langCode = language.toLowerCase().substring(0, 2)
                                const currentLanguages = user.preferredLanguages || []
                                const newLanguages = checked
                                  ? [...currentLanguages, langCode]
                                  : currentLanguages.filter((l) => l !== langCode)
                                setUser({ ...user, preferredLanguages: newLanguages })
                              }}
                            />
                            <Label htmlFor={`lang-${language}`} className="text-xs font-semibold truncate">
                              {language}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Reading Method Preferences */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Reading Method</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                      <div className="grid grid-cols-1 gap-2">
                        {["Print Books", "E-books", "Audiobooks", "All Formats"].map((method) => (
                          <div key={method} className="flex items-center space-x-2">
                            <Checkbox
                              id={`method-${method}`}
                              checked={user.settings?.readingMethods?.includes(method) || false}
                              onCheckedChange={(checked) => {
                                const currentMethods = user.settings?.readingMethods || []
                                const newMethods = checked
                                  ? [...currentMethods, method]
                                  : currentMethods.filter((m) => m !== method)
                                setUser({
                                  ...user,
                                  settings: {
                                    ...user.settings,
                                    readingMethods: newMethods,
                                  },
                                })
                              }}
                            />
                            <Label htmlFor={`method-${method}`} className="text-xs font-semibold truncate">
                              {method}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Platform URL Customization */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Reading Platform URLs</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 space-y-3">
                      {platforms.map((platform) => (
                        <div key={platform.name} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-bold uppercase truncate flex-1 mr-2">
                              {platform.name === "Books" ? "Print" : platform.name}
                            </Label>
                            <Checkbox
                              checked={platform.enabled}
                              onCheckedChange={(checked) => {
                                setPlatforms(
                                  platforms.map((p) => (p.name === platform.name ? { ...p, enabled: !!checked } : p)),
                                )
                              }}
                            />
                          </div>
                          {platform.enabled && (
                            <input
                              type="url"
                              value={platform.url}
                              onChange={(e) => {
                                setPlatforms(
                                  platforms.map((p) => (p.name === platform.name ? { ...p, url: e.target.value } : p)),
                                )
                              }}
                              placeholder={`Enter ${platform.name === "Books" ? "Print" : platform.name} URL`}
                              className="w-full px-3 py-2 text-xs border-2 border-black rounded font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 min-w-0"
                            />
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Genre Preferences */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Favorite Genres</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                      <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
                        {[
                          "Fiction",
                          "Non-Fiction",
                          "Biography/Autobiography",
                          "Mystery/Thriller",
                          "Romance",
                          "Science Fiction",
                          "Fantasy",
                          "Historical Fiction",
                          "Literary Fiction",
                          "Poetry",
                        ]
                          .slice(0, 5)
                          .map((genre) => (
                            <div key={genre} className="flex items-center space-x-2">
                              <Checkbox
                                id={`genre-${genre}`}
                                checked={user.preferredGenres?.includes(genre) || false}
                                onCheckedChange={(checked) => {
                                  const currentGenres = user.preferredGenres || []
                                  const newGenres = checked
                                    ? [...currentGenres, genre]
                                    : currentGenres.filter((g) => g !== genre)
                                  setUser({ ...user, preferredGenres: newGenres })
                                }}
                              />
                              <Label htmlFor={`genre-${genre}`} className="text-xs font-semibold truncate">
                                {genre}
                              </Label>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Age Range Preferences */}
                  <Card className="bg-gray-50 border-2 border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-black uppercase">Age Range</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                      <div className="grid grid-cols-1 gap-2">
                        {["Adult", "Young Adult", "Middle Grade", "Children's", "New Adult"].map((ageRange) => (
                          <div key={ageRange} className="flex items-center space-x-2">
                            <Checkbox
                              id={`age-${ageRange}`}
                              checked={user.ageRange?.includes(ageRange) || false}
                              onCheckedChange={(checked) => {
                                const currentAgeRanges = user.ageRange || []
                                const newAgeRanges = checked
                                  ? [...currentAgeRanges, ageRange]
                                  : currentAgeRanges.filter((ar) => ar !== ageRange)
                                setUser({ ...user, ageRange: newAgeRanges })
                              }}
                            />
                            <Label htmlFor={`age-${ageRange}`} className="text-xs font-semibold truncate">
                              {ageRange}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Reading Stats */}
                  <Card className="bg-gradient-to-r from-orange-400 to-orange-500 border-2 border-black">
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-xl font-black text-black">{books.length}</div>
                          <div className="text-xs font-bold text-black uppercase">Total Books</div>
                        </div>
                        <div>
                          <div className="text-xl font-black text-black">{readBooks.size}</div>
                          <div className="text-xs font-bold text-black uppercase">Read</div>
                        </div>
                        <div>
                          <div className="text-xl font-black text-black">{wantToReadBooks.size}</div>
                          <div className="text-xs font-bold text-black uppercase">Want to Read</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </CardContent>
              )}
            </Card>
          </aside>

          {/* Main Content */}
          <main className="md:col-span-4 space-y-6">
            <Card className="bg-white shadow-xl border-2 border-black">
              <CardContent className="p-4">
                <BookFilters
                  authors={authors}
                  books={books}
                  selectedAuthors={selectedAuthors}
                  sortBy={sortBy}
                  advancedFilters={advancedFilters}
                  onAuthorsChange={setSelectedAuthors}
                  onSortChange={setSortBy}
                  onAdvancedFiltersChange={setAdvancedFilters}
                />
              </CardContent>
            </Card>

            <Card className="bg-white shadow-xl border-2 border-black">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <CardTitle className="text-xl font-black text-black flex items-center gap-2 uppercase">
                    <BookOpen className="w-6 h-6" />
                    My Bookshelf
                  </CardTitle>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <Badge
                      variant="secondary"
                      className="bg-white text-black border-2 border-black font-bold px-2 py-1 order-1 sm:order-2"
                    >
                      <span className="font-black text-xs">READING PROGRESS</span>
                      <Separator orientation="vertical" className="mx-2 h-3 bg-black/20" />
                      <span className="font-black text-xs">
                        {readBooks.size} OF {books.length}
                      </span>
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-2 border-black text-black font-bold px-2 py-0.5 order-2 sm:order-1"
                    >
                      <span className="text-xs">
                        {sortedBooks.length} of {books.length} books
                      </span>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {sortedBooks.length > 0 ? (
                  <BookGrid
                    books={sortedBooks}
                    authors={authors}
                    readBooks={readBooks}
                    wantToReadBooks={wantToReadBooks}
                    dontWantBooks={dontWantBooks}
                    platforms={platforms}
                    userReadingMethods={user.settings?.readingMethods || []}
                    friends={friends}
                    groups={[]}
                    sharedBooks={sharedBooks}
                    onBookShared={handleBookShared}
                    onToggleRead={(bookId) => {
                      setReadBooks((prev) => {
                        const newSet = new Set(prev)
                        if (newSet.has(bookId)) {
                          newSet.delete(bookId)
                        } else {
                          newSet.add(bookId)
                        }
                        return newSet
                      })
                    }}
                    onToggleWantToRead={(bookId) => {
                      setWantToReadBooks((prev) => {
                        const newSet = new Set(prev)
                        if (newSet.has(bookId)) {
                          newSet.delete(bookId)
                        } else {
                          newSet.add(bookId)
                        }
                        return newSet
                      })
                    }}
                    onToggleDontWant={(bookId) => {
                      setDontWantBooks((prev) => {
                        const newSet = new Set(prev)
                        if (newSet.has(bookId)) {
                          newSet.delete(bookId)
                        } else {
                          newSet.add(bookId)
                        }
                        return newSet
                      })
                    }}
                    onRecommendationSent={() => {}} // Removed recommendation functionality
                  />
                ) : (
                  <div className="text-center py-16">
                    <div className="mx-auto w-24 h-24 bg-orange-400 rounded-full flex items-center justify-center mb-4 border-2 border-black">
                      <BookOpen className="w-12 h-12 text-black" />
                    </div>
                    <h3 className="text-2xl font-black text-black mb-2 uppercase">Start Your Personal Library</h3>
                    <p className="text-sm font-semibold text-gray-700 max-w-md mx-auto">
                      Add your favorite authors to discover and track their books. This is your personal reading space -
                      no accounts needed, just bookmark this page!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto border-2 border-black bg-white">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-black uppercase">Settings</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(false)}
                  className="border-2 border-black hover:bg-black hover:text-white font-bold"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <SettingsPanel platforms={platforms} setPlatforms={setPlatforms} />
            </CardContent>
          </Card>
        </div>
      )}

      <footer className="mt-12 py-6 border-t-2 border-black bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-black">
              This site was designed by Susanna Kemp as a personal project. It is intended for individual use and may
              not be copied without permission.
            </p>
            
            <p className="text-xs font-semibold text-gray-700">
              Your book collection and preferences are stored locally on your device only. No data is sent to external
              servers. If you clear your browser data or lose your device, your collection will be lost permanently.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
