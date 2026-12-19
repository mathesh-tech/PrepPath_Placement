const topics='Arrays|Strings|Hashing|Two pointers|Sliding window|Prefix sums|Binary search|Sorting|Linked lists|Stack|Deque|Recursion|Backtracking|Trees|BST|Heaps|Greedy|Graphs|Dynamic programming|SQL'.split('|')
const Q=[]
function q(t,name,task,input,out,hint,time,code,extra=''){
Q.push({t,name,task,input,out,hint,time,code,extra})}
q(0,'Largest and smallest element','Print the minimum followed by the maximum.','5 7 2 9 4 1','1 9','Start both values at the first element. Compare each new value with both extremes.','n','int lo=a[0], hi=a[0];\nfor(int x:a){lo=Math.min(lo,x); hi=Math.max(hi,x);}\nSystem.out.println(lo+" "+hi);')
q(0,'Second largest distinct element','Print the runner-up or -1 if all numbers are equal.','6 12 35 1 10 34 1','34','When a new maximum appears, the old maximum becomes second. Ignore ties.','n','long best=Long.MIN_VALUE, second=best;\nfor(int x:a){\n if(x>best){second=best; best=x;}\n else if(x<best && x>second) second=x;\n}\nSystem.out.println(second==Long.MIN_VALUE?-1:second);')
q(0,'Missing number','Find the missing value among distinct numbers from 1 through n+1.','4 1 2 4 5','3','Subtract each value from the expected arithmetic series sum.','n','long s=(n+1L)*(n+2)/2;\nfor(int x:a)s-=x;\nSystem.out.println(s);')
q(0,'Maximum subarray sum','Find the largest total of a nonempty contiguous section.','5 -2 3 -1 4 -6','6','At each index either extend the previous sum or start fresh. Keep the best seen anywhere.','n','int end=a[0],best=end;\nfor(int i=1;i<n;i++){\n end=Math.max(a[i],end+a[i]);\n best=Math.max(best,end);\n}\nSystem.out.println(best);')
q(1,'Palindrome check','Check whether a word reads the same backwards.','level','true','Compare mirrored positions until they meet.','n','boolean ok=true;\nfor(int i=0;i<s.length()/2;i++) if(s.charAt(i)!=s.charAt(s.length()-1-i))ok=false;\nSystem.out.println(ok);','s')
q(1,'Valid anagram','Check whether two lowercase English words have equal letter counts.','listen silent','true','Add for the first word and subtract for the second. All counts should return to zero.','n + m','int[] f=new int[26];\nfor(char c:s.toCharArray())f[c-97]++;\nfor(char c:b.toCharArray())f[c-97]--;\nSystem.out.println(Arrays.stream(f).allMatch(x->x==0));','sb')
q(2,'Two sum','Print indices of two different elements adding to k, or -1.','4 2 7 11 15 9','0 1','Store earlier values with their indices. Look for k minus the current value before inserting.','n','Map<Integer,Integer> m=new HashMap<>();\nfor(int i=0;i<n;i++){\n if(m.containsKey(k-a[i])){System.out.println(m.get(k-a[i])+" "+i);return;}\n m.put(a[i],i);\n}\nSystem.out.println(-1);','k')
q(2,'First unique character','Print the first index whose character occurs once, or -1.','swiss','1','Count first. Scan the original word again to preserve order.','n','Map<Character,Integer> m=new HashMap<>();\nfor(char c:s.toCharArray())m.merge(c,1,Integer::sum);\nfor(int i=0;i<s.length();i++)if(m.get(s.charAt(i))==1){System.out.println(i);return;}\nSystem.out.println(-1);','s')
q(3,'Remove sorted duplicates','Print the number of distinct elements in a sorted array.','5 1 1 2 3 3','3','Each change between neighbours begins a new group.','n','int count=1;\nfor(int i=1;i<n;i++)if(a[i]!=a[i-1])count++;\nSystem.out.println(count);')
q(3,'Sorted pair sum','Does a sorted array contain a pair at different positions with sum k?','5 1 3 4 7 9 10','true','A sum too small means the left value cannot work with any remaining value.','n','int l=0,r=n-1;\nwhile(l<r){int v=a[l]+a[r]; if(v==k)break; if(v<k)l++;else r--;}\nSystem.out.println(l<r);','k')
q(4,'Maximum sum of size K','Find the largest contiguous sum of exactly k values (1 ≤ k ≤ n).','6 2 1 5 1 3 2 3','9','Add the entering element and remove the one k places behind. Compare only full windows.','n','int sum=0,best=Integer.MIN_VALUE;\nfor(int i=0;i<n;i++){\n sum+=a[i]; if(i>=k)sum-=a[i-k];\n if(i>=k-1)best=Math.max(best,sum);\n}\nSystem.out.println(best);','k')
q(4,'Longest unique substring','Print the longest length with no repeated characters.','abba','2','Remove characters from the left until the next character can enter safely.','n','Set<Character> set=new HashSet<>();\nint l=0,best=0;\nfor(char c:s.toCharArray()){\n while(set.contains(c))set.remove(s.charAt(l++));\n set.add(c); best=Math.max(best,set.size());\n}\nSystem.out.println(best);','s')
q(5,'Pivot index','Find the first index with equal sums on either side, or -1.','6 1 7 3 6 5 6','3','Right sum equals total minus left minus the current element.','n','int sum=Arrays.stream(a).sum(),l=0;\nfor(int i=0;i<n;i++){if(l==sum-l-a[i]){System.out.println(i);return;} l+=a[i];}\nSystem.out.println(-1);')
q(5,'Count subarrays with sum K','Count nonempty contiguous sections with sum k, including overlaps.','3 1 1 1 2','2','An earlier prefix equal to current sum minus k gives a match. Seed one empty prefix.','n','Map<Integer,Integer> m=new HashMap<>();m.put(0,1);\nint sum=0,count=0;\nfor(int x:a){sum+=x;count+=m.getOrDefault(sum-k,0);m.merge(sum,1,Integer::sum);}\nSystem.out.println(count);','k')
q(6,'First occurrence','In a sorted array find the first index of k, or -1.','5 1 2 2 2 3 2','1','Keep the first possible answer inside a shrinking half-open range.','log n','int l=0,r=n;\nwhile(l<r){int mid=(l+r)/2;if(a[mid]<k)l=mid+1;else r=mid;}\nSystem.out.println(l<n && a[l]==k?l:-1);','k')
q(7,'Sort three colors','Sort values 0, 1 and 2 in place.','5 2 0 1 2 0','[0, 0, 1, 2, 2]','Keep zeros on the left and twos on the right. Recheck a value moved from the right.','n','int l=0,i=0,r=n-1;\nwhile(i<=r){\n if(a[i]==0){a[i++]=a[l];a[l++]=0;}\n else if(a[i]==2){a[i]=a[r];a[r--]=2;}else i++;\n}\nSystem.out.println(Arrays.toString(a));')
q(8,'Reverse a linked list','Build a singly linked list in input order and print its reversed values.','3 1 2 3','3 2 1','Save the next link before pointing each node to its predecessor.','n','Node prev=null;\nwhile(head!=null){Node next=head.next;head.next=prev;prev=head;head=next;}\nfor(Node p=prev;p!=null;p=p.next)System.out.print(p.v+" ");','list')
q(8,'Middle node','Build a list and print the middle value. Use the second middle for even lengths.','4 1 2 3 4','3','A fast pointer moving twice as quickly reaches the end when the slow one reaches the middle.','n','Node slow=head,fast=head;\nwhile(fast!=null && fast.next!=null){slow=slow.next;fast=fast.next.next;}\nSystem.out.println(slow.v);','list')
q(9,'Valid parentheses','Decide whether brackets () [] {} close in the correct order.','([])','true','Push expected closing brackets. Check for an empty stack before popping.','n','Deque<Character> d=new ArrayDeque<>();\nfor(char c:s.toCharArray()){\n if(c==40)d.push(\')\');else if(c==91)d.push(\']\');else if(c==123)d.push(\'}\');\n else if(d.isEmpty()||d.pop()!=c){System.out.println(false);return;}\n}\nSystem.out.println(d.isEmpty());','s')
q(9,'Next greater element','For each item print the first strictly greater value to its right, or -1.','4 4 5 2 8','5 8 8 -1','Scan backwards and discard candidates no larger than the current number.','n','Deque<Integer>d=new ArrayDeque<>();\nfor(int i=n-1;i>=0;i--){int x=a[i];while(!d.isEmpty()&&d.peek()<=x)d.pop();a[i]=d.isEmpty()?-1:d.peek();d.push(x);}\nfor(int x:a)System.out.print(x+" ");')
q(10,'Sliding window maximum','Print the maximum of every consecutive k values (1 ≤ k ≤ n).','5 1 3 -1 2 5 3','3 3 5','Keep indices in decreasing order of value. Expire old indices from the front. Each index enters and leaves once.','n','Deque<Integer>d=new ArrayDeque<>();\nfor(int i=0;i<n;i++){\n if(!d.isEmpty()&&d.peek()<=i-k)d.poll();\n while(!d.isEmpty()&&a[d.peekLast()]<=a[i])d.pollLast();\n d.add(i);if(i>=k-1)System.out.print(a[d.peek()]+" ");\n}','k')
q(11,'Recursive array sum','Sum all elements using recursion.','3 3 4 5','12','An empty prefix contributes zero. Add the last value to the answer for a shorter prefix.','n','class R{int sum(int i){return i==0?0:a[i-1]+sum(i-1);}}\nSystem.out.println(new R().sum(n));')
q(12,'Subset sum','Can any subset sum to k? Allow the empty subset. Use n ≤ 20.','4 1 4 6 9 10','true','Branch at each index. Take the value or skip it and pass the remaining target down.','2^n','class R{boolean go(int i,int left){\n if(i==n)return left==0;\n return go(i+1,left-a[i])||go(i+1,left);\n}}\nSystem.out.println(new R().go(0,k));','k')
q(13,'Binary tree height','A complete tree is stored level by level. Print its height in nodes.','5 1 2 3 4 5','3','Children of index i are 2i+1 and 2i+2. Missing children have height zero.','n','class Tree{int h(int i){return i>=n?0:1+Math.max(h(2*i+1),h(2*i+2));}}\nSystem.out.println(new Tree().h(0));')
q(13,'Level order traversal','Print the sum at each level of a complete tree given in level order.','5 1 2 3 4 5','1 5 9','Consume the current queue size before processing any children.','n','Queue<Integer>d=new ArrayDeque<>();d.add(0);\nwhile(!d.isEmpty()){int sum=0;\n for(int j=d.size();j>0;j--){int i=d.remove();sum+=a[i];if(2*i+1<n)d.add(2*i+1);if(2*i+2<n)d.add(2*i+2);}\n System.out.print(sum+" ");}')
q(14,'Validate a BST','Is this complete tree in level order a strict binary search tree?','3 4 2 6','true','Pass both ancestor bounds down. A left child must be below its parent and above the inherited lower bound.','n','class Tree{boolean ok(int i,long l,long r){\n return i>=n || (l<a[i] && a[i]<r && ok(2*i+1,l,a[i]) && ok(2*i+2,a[i],r));\n}}\nSystem.out.println(new Tree().ok(0,Long.MIN_VALUE,Long.MAX_VALUE));')
q(15,'Kth largest element','Print the kth largest value counting duplicates, 1 ≤ k ≤ n.','5 2 5 6 1 3 2','5','Keep the k largest in a min-heap. Its smallest value is your answer.','n log(k+1)','PriorityQueue<Integer>h=new PriorityQueue<>();\nfor(int x:a){h.add(x);if(h.size()>k)h.poll();}\nSystem.out.println(h.peek());','k')
q(16,'Jump game','Each nonnegative value gives the maximum forward jump. Can you reach the last index from index zero?','5 3 2 1 0 4','false','Visit only reachable positions. Extend the farthest reachable index at each step.','n','int last=0;\nfor(int i=0;i<n&&i<=last;i++)last=Math.max(last,i+a[i]);\nSystem.out.println(last>=n-1);')
q(17,'Shortest path with jumps','From index zero you can jump exactly a[i] positions left or right within bounds. Find the fewest jumps to the last index or -1.','4 2 1 1 0','2','Treat indices as vertices. Breadth-first search reaches each vertex by a shortest path first.','n','int[] dist=new int[n];Arrays.fill(dist,-1);dist[0]=0;\nQueue<Integer>d=new ArrayDeque<>();d.add(0);\nwhile(!d.isEmpty()){int i=d.remove();\n for(int j:new int[]{i+a[i],i-a[i]})if(j>=0&&j<n&&dist[j]<0){dist[j]=dist[i]+1;d.add(j);}\n}\nSystem.out.println(dist[n-1]);')
q(17,'Count connected components','Each index i has an undirected edge to index a[i]. Count separate groups.','5 1 0 3 2 4','3','Add edges in both directions. Every search from an unseen vertex starts a new component.','n','List<List<Integer>> g=new ArrayList<>();\nfor(int i=0;i<n;i++)g.add(new ArrayList<>());\nfor(int i=0;i<n;i++){g.get(i).add(a[i]);g.get(a[i]).add(i);}\nboolean[] seen=new boolean[n];int count=0;\nfor(int i=0;i<n;i++)if(!seen[i]){count++;Deque<Integer>d=new ArrayDeque<>();d.push(i);seen[i]=true;\n while(!d.isEmpty())for(int j:g.get(d.pop()))if(!seen[j]){seen[j]=true;d.push(j);}\n}\nSystem.out.println(count);')
q(18,'House robber','Maximize the sum of nonadjacent elements. You may skip all values.','5 2 7 9 3 1','12','Choose between skipping this value and adding it to the best total two steps back.','n','int prev=0,best=0;\nfor(int x:a){int next=Math.max(best,prev+x);prev=best;best=next;}\nSystem.out.println(best);')
q(18,'Minimum coins','Use unlimited copies of positive denominations to make k ≥ 0. Print the fewest coins or -1.','3 1 3 4 6','2','Zero needs no coins. For each sum, try every possible last coin and reuse the smaller answer.','n × k','int[] dp=new int[k+1];Arrays.fill(dp,k+1);dp[0]=0;\nfor(int i=1;i<=k;i++)for(int x:a)if(x<=i)dp[i]=Math.min(dp[i],1+dp[i-x]);\nSystem.out.println(dp[k]>k?-1:dp[k]);','k')
q(18,'Longest increasing subsequence','Find the longest strictly increasing length. You may skip positions.','5 3 1 2 2 5','3','Store the best length ending at each position. Extend from smaller earlier values.','n²','int[] dp=new int[n];Arrays.fill(dp,1);\nfor(int i=0;i<n;i++)for(int j=0;j<i;j++)if(a[j]<a[i])dp[i]=Math.max(dp[i],dp[j]+1);\nSystem.out.println(Arrays.stream(dp).max().getAsInt());')
q(18,'Longest common subsequence','Find the length of the longest sequence appearing in order in both words.','abcde ace','3','Use a table of prefix lengths. Matching letters extend the diagonal. Otherwise skip one letter on either side.','n × m','int n=s.length(),m=b.length();int[][] dp=new int[n+1][m+1];\nfor(int i=1;i<=n;i++)for(int j=1;j<=m;j++)\n dp[i][j]=s.charAt(i-1)==b.charAt(j-1)?1+dp[i-1][j-1]:Math.max(dp[i-1][j],dp[i][j-1]);\nSystem.out.println(dp[n][m]);','sb')
const schema='Employees(id, name, dept, pay)\n1 Ana 10 500\n2 Ravi 20 700\n3 Mia 10 600\n4 Dev NULL 700\n\nTeams(id, title)\n10 Data\n20 Web\n30 QA'
for(let [name,task,out,hint,code] of [
['SELECT basics','List employee names in ID order.','Ana, Ravi, Mia, Dev','SELECT chooses columns. FROM identifies the table. ORDER BY sets the display order.','SELECT name FROM Employees ORDER BY id'],
['Filter with WHERE','List names earning above 500 in ID order.','Ravi, Mia, Dev','Use WHERE before sorting. Exclude 500 itself.','SELECT name FROM Employees WHERE pay > 500 ORDER BY id'],
['Sort and limit','Show the top two earners, breaking ties by smaller ID.','Ravi, Dev','Sort salary descending and ID ascending. LIMIT keeps the first rows.','SELECT name FROM Employees ORDER BY pay DESC,id LIMIT 2'],
['Distinct salaries','Show each salary once in increasing order.','500, 600, 700','DISTINCT removes duplicate result rows.','SELECT DISTINCT pay FROM Employees ORDER BY pay'],
['Missing departments','Find employees without a department.','Dev','NULL means unknown. Test it with IS NULL.','SELECT name FROM Employees WHERE dept IS NULL'],
['Aggregate pay','Return the mean salary.','625','AVG summarizes all non-null values.','SELECT AVG(pay) FROM Employees'],
['Group by team','Count assigned employees per department ID.','10 → 2, 20 → 1','Filter out missing IDs and form one group per department.','SELECT dept,COUNT(*) FROM Employees WHERE dept IS NOT NULL GROUP BY dept'],
['Filter groups','Find department IDs with at least two people.','10','HAVING tests an aggregate after grouping.','SELECT dept FROM Employees WHERE dept IS NOT NULL GROUP BY dept HAVING COUNT(*)>=2'],
['Inner join','Pair each assigned name with a team title.','Ana Data, Ravi Web, Mia Data','Match the department key to the team ID.','SELECT e.name,t.title FROM Employees e JOIN Teams t ON e.dept=t.id'],
['Left join','List every team title and headcount, including empty teams.','Data 2, Web 1, QA 0','Keep Teams on the left. Count matched employee IDs to avoid counting the empty row.','SELECT t.title,COUNT(e.id) FROM Teams t LEFT JOIN Employees e ON e.dept=t.id GROUP BY t.id,t.title'],
['Above average','Find names earning above the company average.','Ravi, Dev','Use a scalar subquery to calculate the comparison value.','SELECT name FROM Employees WHERE pay>(SELECT AVG(pay) FROM Employees)'],
['Second highest salary','Find the second highest distinct salary.','600','Take the maximum below the overall maximum.','SELECT MAX(pay) FROM Employees WHERE pay<(SELECT MAX(pay) FROM Employees)'],
['Self join','Show pairs of coworkers in the same department once each.','Ana Mia','Give the table two aliases. Require the first ID to be smaller.','SELECT a.name,b.name FROM Employees a JOIN Employees b ON a.dept=b.dept AND a.id<b.id'],
['Dense rank','Rank names by pay, highest first with no gaps.','Ravi 1, Dev 1, Mia 2, Ana 3','A window function ranks rows while preserving names.','SELECT name,DENSE_RANK() OVER(ORDER BY pay DESC) AS r FROM Employees'],
['CTE and partitions','Find all top earners in each assigned department.','Mia, Ravi','Compute a maximum per department inside a named result, then filter outside.','WITH p AS (SELECT *,MAX(pay) OVER(PARTITION BY dept) AS top_pay FROM Employees WHERE dept IS NOT NULL) SELECT name FROM p WHERE pay=top_pay']
])q(19,name,task,schema,out,hint,'plan dependent',code+';')
const LC=[
['LC 1491 · Average Salary Excluding Min & Max','average-salary-excluding-the-minimum-and-maximum-salary'],
['LC 1796 · Second Largest Digit in a String','second-largest-digit-in-a-string'],
['LC 268 · Missing Number','missing-number'],
['LC 53 · Maximum Subarray','maximum-subarray'],
['LC 125 · Valid Palindrome','valid-palindrome'],
['LC 242 · Valid Anagram','valid-anagram'],
['LC 1 · Two Sum','two-sum'],
['LC 387 · First Unique Character in a String','first-unique-character-in-a-string'],
['LC 26 · Remove Duplicates from Sorted Array','remove-duplicates-from-sorted-array'],
['LC 167 · Two Sum II - Input Array Is Sorted','two-sum-ii-input-array-is-sorted'],
['LC 643 · Maximum Average Subarray I','maximum-average-subarray-i'],
['LC 3 · Longest Substring Without Repeating Characters','longest-substring-without-repeating-characters'],
['LC 724 · Find Pivot Index','find-pivot-index'],
['LC 560 · Subarray Sum Equals K','subarray-sum-equals-k'],
['LC 34 · Find First and Last Position of Element','find-first-and-last-position-of-element-in-sorted-array'],
['LC 75 · Sort Colors','sort-colors'],
['LC 206 · Reverse Linked List','reverse-linked-list'],
['LC 876 · Middle of the Linked List','middle-of-the-linked-list'],
['LC 20 · Valid Parentheses','valid-parentheses'],
['LC 496 · Next Greater Element I','next-greater-element-i'],
['LC 239 · Sliding Window Maximum','sliding-window-maximum'],
['LC 1480 · Running Sum of 1d Array','running-sum-of-1d-array'],
['LC 416 · Partition Equal Subset Sum','partition-equal-subset-sum'],
['LC 104 · Maximum Depth of Binary Tree','maximum-depth-of-binary-tree'],
['LC 102 · Binary Tree Level Order Traversal','binary-tree-level-order-traversal'],
['LC 98 · Validate Binary Search Tree','validate-binary-search-tree'],
['LC 215 · Kth Largest Element in an Array','kth-largest-element-in-an-array'],
['LC 55 · Jump Game','jump-game'],
['LC 1306 · Jump Game III','jump-game-iii'],
['LC 547 · Number of Provinces','number-of-provinces'],
['LC 198 · House Robber','house-robber'],
['LC 322 · Coin Change','coin-change'],
['LC 300 · Longest Increasing Subsequence','longest-increasing-subsequence'],
['LC 1143 · Longest Common Subsequence','longest-common-subsequence'],
['LC 1757 · Recyclable and Low Fat Products','recyclable-and-low-fat-products'],
['LC 595 · Big Countries','big-countries'],
['LC 586 · Customer Placing the Largest Number of Orders','customer-placing-the-largest-number-of-orders'],
['LC 1148 · Article Views I','article-views-i'],
['LC 584 · Find Customer Referee','find-customer-referee'],
['LC 1251 · Average Selling Price','average-selling-price'],
['LC 2356 · Number of Unique Subjects per Teacher','number-of-unique-subjects-taught-by-each-teacher'],
['LC 596 · Classes More Than 5 Students','classes-more-than-5-students'],
['LC 1068 · Product Sales Analysis I','product-sales-analysis-i'],
['LC 175 · Combine Two Tables','combine-two-tables'],
['LC 181 · Employees Earning More Than Their Managers','employees-earning-more-than-their-managers'],
['LC 176 · Second Highest Salary','second-highest-salary'],
['LC 197 · Rising Temperature','rising-temperature'],
['LC 178 · Rank Scores','rank-scores'],
['LC 184 · Department Highest Salary','department-highest-salary']
]
const base=[[0,1],[2,3],[4,5],[6,7],[8,9],[10],[11],[12,13],[14],[15],[16],[17],[18],[19],[20],[21],[22],[23],[24],[25],[26],[27],[28],[29],[30],[31],[32],[33],[3,20],[22,31,33]]
const plan=Array.from({length:90},(_,i)=>{let d=i%30;return [...base[d],...(d%2===0?[34+d/2]:[])]})
function java(x,sol){
let e=x.extra
let init=e=='s'||e=='sb'?'String s=sc.next();'+(e=='sb'?'\nString b=sc.next();':''):'int n=sc.nextInt();\nint[] a=new int[n];\nfor(int i=0;i<n;i++) a[i]=sc.nextInt();'+(e=='k'?'\nint k=sc.nextInt();':e=='list'?'\nclass Node{int v; Node next; Node(int x,Node p){v=x;next=p;}}\nNode head=null;\nfor(int i=n-1;i>=0;i--)head=new Node(a[i],head);':'')
return 'import java.util.*;\nclass Main {\n  public static void main(String[] args) {\n    Scanner sc=new Scanner(System.in);\n    '+(init+'\n'+(sol?x.code:'// Write your logic here')).replaceAll('\n','\n    ')+'\n  }\n}'}
