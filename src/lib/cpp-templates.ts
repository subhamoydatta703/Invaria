export const CPP_PATTERN_TEMPLATES: Record<string, string> = {
  "two-pointers": `int left = 0, right = (int)arr.size() - 1;
while (left < right) {
    int sum = arr[left] + arr[right];
    if (sum == target) {
        return {left, right};
    } else if (sum < target) {
        left++;
    } else {
        right--;
    }
}`,
  "sliding-window": `int left = 0, best = 0;
unordered_map<char, int> freq;
for (int right = 0; right < (int)s.size(); ++right) {
    freq[s[right]]++;
    while (/* window invalid */) {
        if (--freq[s[left]] == 0) freq.erase(s[left]);
        left++;
    }
    best = max(best, right - left + 1);
}`,
  "hashmap-frequency": `unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); ++i) {
    int need = target - nums[i];
    if (seen.count(need)) return {seen[need], i};
    seen[nums[i]] = i;
}`,
  "monotonic-stack": `vector<int> ans(nums.size(), 0);
stack<int> st; // store indices
for (int i = 0; i < (int)nums.size(); ++i) {
    while (!st.empty() && nums[i] > nums[st.top()]) {
        int idx = st.top();
        st.pop();
        ans[idx] = i - idx;
    }
    st.push(i);
}`,
  "binary-search": `int lo = 0, hi = (int)nums.size() - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`,
  "linked-list": `ListNode* prev = nullptr;
ListNode* curr = head;
while (curr != nullptr) {
    ListNode* nxt = curr->next;
    curr->next = prev;
    prev = curr;
    curr = nxt;
}
return prev;`,
  "backtracking-recursion": `void backtrack(int start, vector<int>& path, vector<vector<int>>& res, vector<int>& nums) {
    res.push_back(path);
    for (int i = start; i < (int)nums.size(); ++i) {
        path.push_back(nums[i]);
        backtrack(i + 1, path, res, nums);
        path.pop_back();
    }
}`,
  "trees-dfs-bfs": `int dfs(TreeNode* node) {
    if (!node) return 0;
    int left = dfs(node->left);
    int right = dfs(node->right);
    return 1 + max(left, right);
}`,
  "graphs-traversal": `// Kahn's Topological Sort (BFS)
queue<int> q;
for (int i = 0; i < n; ++i) if (indegree[i] == 0) q.push(i);
int visited = 0;
while (!q.empty()) {
    int u = q.front(); q.pop();
    visited++;
    for (int v : adj[u]) {
        if (--indegree[v] == 0) q.push(v);
    }
}`,
  "dynamic-programming": `const int INF = 1e9;
vector<int> dp(n + 1, INF);
dp[0] = 0;
for (int x = 1; x <= n; ++x) {
    for (int choice : choices) {
        if (x >= choice) {
            dp[x] = min(dp[x], dp[x - choice] + 1);
        }
    }
}`,
  "intervals-greedy": `sort(intervals.begin(), intervals.end());
vector<vector<int>> merged;
for (auto& iv : intervals) {
    if (merged.empty() || merged.back()[1] < iv[0]) {
        merged.push_back(iv);
    } else {
        merged.back()[1] = max(merged.back()[1], iv[1]);
    }
}`,
  "heaps-priority-queue": `priority_queue<int, vector<int>, greater<int>> minHeap;
for (int num : nums) {
    minHeap.push(num);
    if ((int)minHeap.size() > k) {
        minHeap.pop();
    }
}
return minHeap.top();`,
  "dp-2d-advanced": `int m = s1.size(), n = s2.size();
vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
for (int i = 1; i <= m; ++i) {
    for (int j = 1; j <= n; ++j) {
        if (s1[i - 1] == s2[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];
        else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
    }
}
return dp[m][n];`,
  "graphs-advanced": `// Dijkstra Shortest Path (Min-Heap)
vector<int> dist(n, INT_MAX);
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
dist[src] = 0;
pq.push({0, src});
while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u]) {
        if (d + w < dist[v]) {
            dist[v] = d + w;
            pq.push({dist[v], v});
        }
    }
}`,
  "tries-prefix": `struct TrieNode {
    TrieNode* children[26] = {};
    bool isEnd = false;
};

void insert(TrieNode* root, const string& word) {
    TrieNode* curr = root;
    for (char c : word) {
        int idx = c - 'a';
        if (!curr->children[idx]) curr->children[idx] = new TrieNode();
        curr = curr->children[idx];
    }
    curr->isEnd = true;
}`,
  "bit-manipulation": `int ans = 0;
for (int x : nums) ans ^= x;   // cancels pairs: a ^ a == 0
// Clear lowest set bit: n = n & (n - 1);`,
};
