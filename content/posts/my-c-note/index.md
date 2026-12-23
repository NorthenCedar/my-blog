---
title: C语言入门
date: 2026-10-29
updated: 2026-12-23
summary: 了解c语言，也同样是一篇笔记
tags: [教程, 个人, 备忘]
draft: false
cover: ./cover.webp
coverAlt: 木桌上的程序流程图笔记、铅笔与机械键盘
---
最基础的输入输出、if语句就不写了，开头主要先记与python不一样的地方

## 学校的知识点:(
1.int x = '\144';是八进制数（\后加上三个不大于7的数）
   int x = '\x64';是十六进制数（\加x再加两个数或A~F）
   也可以x = 0144;   or  x = 0x64;



2.'a'是字符，占一个字节；  "a"是字符串(a\0)占两个字节



3.三目运算符，下面是例子。（?是判断，真就运行冒号前面的。反之就运行后面的）
```c
#include <stdio.h>

int main()
{
    int a, b, c, max;
    scanf("%d %d %d", &a, &b, &c);
    max = a>b ? (a>c ? a:c) : (b>c ? b:c);
    printf("%d\n", max);

    return 0;

}
```



4.当输入中有字符或字符串时，**不要用空格来隔开**，尽量用逗号，因为空格会被当成字符赋进变量里



5.char a;是单个字符
   char str[];是字符串(%s)，或者用循环和getchar也可以实现输入字符串



6.b = %8.3f;总宽共8位（小数点后3位，小数点占1位，整数部分占前4位，不足左侧补空格），右对齐
   - b = %-8.3f;左对齐
   - %2d  从头开始取两位，eg:输入2000，输出20



7.一个回归年：365.2422天



8.floor向下取整；ceil向上取整；trunc取整（去小数）



9.1 byte = 8 bit
   - 一个int四个字节；float四字节；double八字节；char一字节



10.%hd短整型，%hu无符号短整型，%p是地址



11.char str[] = "ab\0cd";
    printf("%d\n", sizeof(str));   //输出结果是6，sizeof会把这个变量在**内存中占的总字节数**计算出来，这串str有四个字母和中间一个\0转义字符和字符串末尾自带的\0，所以是6
   printf("%d\n", strlen(str));   //结果就是2，strlen是计算字符串的**有效长度**，遇到第一个\0就停了

   **sizeof 是静态运算符**，它的结果在编译时就决定了，sizeof括号里面的运算不会做。如a = 6;sizeof(a + 1.0)结果是8，因为结果是浮点型，但是printf("%d",a)结果还是6。sizeof只看括号内结果的类型，不运算。



12.x = 3 << 1; 这个“<< 1”是让3变为二进制再**左移**一位（末尾补0）：3的二进制是11，左移一位变为110，所以此时x变成6了
    x = 8 >> 2;同理，8的二进制是1000，**>>是右移**两位（去掉低两位），所以变为10，x = 2;



13.a:97 A:65 0:48



14.||或语句时前面为**真**时后面的语句不执行；&&前面为**假**时后面的语句不执行



15.

```c
    x = 0;
    a = ++x * ++x;
    //结果是4，因为会先把两个++x全都算完之后才进行乘法运算
```



16.我们知道x \*= a+b;是x = x\*(a+b),但是在define函数中**x \*= a+b;是x = x\*a +b;**



17.

```c
    int a=4,b;
    a = (++a, b=a+10);
    //最后a = 15;因为逗号运算是从左往右算，最右边的值赋给a
```



18.

```c
    x = 0;
    printf("x = %d, y = %d\n", ++x, ++x);
    //结果是x = 2, y = 2。因为printf里面是从右往左执行的（老一点的编译器）
    x = 0;
    printf("x = %d, y = %d\n", x++, x++);
    //结果是x = 1, y = 0。先把x的值赋给y =，再++，再给x =，再++
```



19.x = 3&4;这个是按位运算
```text
先把3和4都写成二进制
011
100
然后再上下一位一位对着比，&就是两个都是1才为1，所以3&4结果是000，也就是0
```
   x = 3|4;
```text
一样先写成二进制
011
100
一位一位对着看，|是有1就为1，所以结果是111，也就是7
```



20.c语言中文本输入最标准的写法
```c
    int c; // 必须是 int
    // getchar() 函数的标准返回值是 int（为了能容纳 0~255 的普通字符，以及 -1 这个特殊的 EOF）
    while ( (c = getchar()) != EOF ) { /* ... */ }
```
   - Windows系统下先按 Ctrl + Z，然后再按回车，输入结束
   - Linux / Mac (包括WSL)：在行首（或者随便输入后）按 Ctrl + D 结束



21.判断是否是字母的三大金刚
   要加一个头文件#include <ctype.h>
   - isalpha(c):判断c是不是英文字母
   - islower(c):判断c是不是小写字母
   - isupper(c):判断c是不是大写字母
```c
#include <stdio.h>
#include <ctype.h> // 必须包含这个头文件

int main() {
    char ch = 'A';
    
    if (isalpha(ch)) {
        printf("%c 是字母\n", ch);
    }
    if (isupper(ch)) {
        printf("%c 是大写字母\n", ch);
    }
    if (!islower(ch)) { // 加个感叹号代表“不是”
        printf("%c 不是小写字母\n", ch);
    }


    // 把字符串全转成大写
    char str[] = "Hello 123!";
    for (int i = 0; str[i] != '\0'; i++) {
        str[i] = toupper(str[i]); 
    }
    printf("%s\n", str); // 输出: HELLO 123!
    
    // 千万不要写 if (isalpha(ch) == 1)。因为在不同的编译器底层，isalpha 判断为真时，可能返回的是 1，也可能是 2、1024 等任意非零数字

    return 0;
}
```





22.有趣的响铃：

```c
    char c = '\7';   // 这里是八进制数，但转换成10进制还是7；在ASCII码表中，十进制数7对应的字符是BEL（响铃）
    printf("%c", c);   // 运行到这个语句就会响一次铃，电脑主板会“滴”一声
```

23.\*(\*(a+i)+j)就等于a\[i\]\[j\]



24.`while(f[j++] = s[i++]);`（一行搞定字符串拷贝/拼接的经典写法）

```c
// 假设 f 足够大，把 s 从下标 i 开始的字符串（含末尾 '\0'）拷到 f 的下标 j 处
int i = 0, j = 0;
while (f[j++] = s[i++]);   // 末尾的分号 ; 表示空循环体，活全在括号里干完了
// 提示：部分编译器开警告时会怀疑你把 == 写成了 =，多套一层括号 while ((f[j++] = s[i++])); 即可消除警告
```

拆开看其实就两步：
- **先赋值再自增**：`j++` 和 `i++` 是后缀自增，所以每轮先把 `s[i]` 赋给 `f[j]`，然后 `i` 和 `j` 各自 `+1`。
- **赋值表达式本身有值（等于刚赋进去的那个字符）**：`while(...)` 顺手拿这个值当循环条件——只要拷的不是 `'\0'`（ASCII 码非 0，为真）就继续下一轮；当把结尾的 `'\0'` 也拷进 `f[j]` 后，表达式的值变成 `0`（为假），循环自动结束，连字符串结束符都顺带补好了。



25.完全平方数等于1+3+5+7+9+...

## switch-case语句
- switch-case语句用来替代需要多个if来判断输入的值的情况
- 遇到匹配的情况一直往下执行，直到遇到break才退出
```c
#include <stdio.h>

int main()
{
    int type;
    // 这行在C++中可以用：    const int THREE = 3; 此处定义一个**常量**，const意为常量，只读不可修改。
    // 但在c中，这里的THREE依旧是一个不可修改的变量。在C中想要达到此效果要在编译阶段实现：#define THREE 3
    scanf("%d", &type);
    switch (type){   //switch()括号里面的必须是整数或者整形的变量
    case 1:
        printf("这是第1条\n");    //试试输入1看看执不执行第二条
    case 1+1:    //case后面也可以是常数计算的表达式
        printf("这是第2条\n");
        break;
    case 3:
    //根据上面说的，此处可以用  case THREE:   case后面必须跟一个常量，不能是变量
        printf("这是第3条\n");
        break;
    default:   //如果不是上面几种情况就会执行此条
        printf("啊？什么\n");
        break;
    }

    return 0;

}
```

## do-while循环
### 是什么
在进入循环时不做检查，而是在循环完一轮循环体的代码后，再来检查循环的条件是否满足，如果满足则继续下一轮循环，不满足结束循环。while先判断，do-while先进循环一次。
### 语法：
```c
do
{
    循环语句
}while(循环语句);

/*
 附赠一个小礼物 随机数的写法
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main()
{
    srand(time(0));
    int a = rand()%100+1;    //这个用来产生1到100的随机数（对100取余得到两位数，再+1就是1到100）
    printf("%d\n", a);

    return 0;
}
*/
```

## for语句
### 语法
for (初始条件; 循环继续的条件; 循环每轮要做的动作){
    循环体里的内容
}
里面的条件可以省，但分号不省
```c
// 写一个阶乘的例子
    int n;
    scanf("%d", &n);
    int fact = 1;

    int i = 1;
    for ( i=1; i<=n; i++){
        fact *= i;
    }

    printf("%d!=%d\n", n, fact);
```

### 整数正序循环拆解的例子
常规的 x % 10 只能抠出最后一个数字。
所以这里用了一个非常巧妙的 mask（掩码）：
1. 第一步算 mask：如果输入 123，用 while 循环算出 mask = 100。
2. 第二步除法（求首位）：123 / 100 = 1，打印出了 1。
3. 第三步取余（去首位）：123 % 100 = 23，把第一位砍掉了。
4. 第四步降级：mask / 10 变成 10。
5. 循环往复，直到 mask 变成 0。
```c
#include <stdio.h>

int main()
{
    int x;
    scanf("%d", &x);
    
    int mask = 1;
    int t = x;

    // 计算 mask（找到最高位的权重，比如输入123，mask就是100）
    while ( t > 9 ) {
        t /= 10;
        mask *= 10;
    }

    // 调试打印（为了让你看到 x 和 mask 的值）
    printf("x=%d, mask=%d\n", x, mask);

    // 正序拆分并输出每一位数字
    do {
        int d = x / mask;
        printf("%d", d);
        
        // 如果不是最后一位，打印一个空格
        if ( mask > 9 ) {
            printf(" ");
        }
        
        // 去掉已经输出的最高位
        x %= mask;
        // mask 降级
        mask /= 10;
    } while ( mask > 0 );
    
    printf("\n");
    
    return 0;
}
```

### 求最大公约数
这里利用辗转相除法求出最大公约数
```c
/*如果b等于0，计算结束，a就是最大公约数；
否则，计算a除以b的余数，让a等于b，而b等于那个余数；
回到第一步。

a    b    t
12   18   12
18   12   6
12   6    0
6    0
*/
#include <stdio.h>

int main()
{
    int a, b;
    int t;
    scanf("%d %d", &a, &b);

    while ( b != 0 ) {
        t = a % b;
        a = b;
        b = t;
    }

    printf("gcd=%d\n", a);
    
    return 0;
}
```

如果要求最小公倍数，可以用最小公倍数=a\*b/最大公约数，先算出最大公约数

### 循环例子
给定一个数（比如输入 2），输出它及后面连续 3 个数（即 2, 3, 4, 5）能组成的所有互不相同的三位数。
```c
#include <stdio.h>

int main()
{
    int a;
    scanf("%d", &a);
    
    int i, j, k;
    int cnt = 0;

    // 用 for 循环直接把初始化、条件、自增写在一行，代码更短
    for (i = a; i <= a + 3; i++) {
        for (j = a; j <= a + 3; j++) {
            for (k = a; k <= a + 3; k++) {
                if (i != j && i != k && j != k) {
                    cnt++;
                    printf("%d%d%d", i, j, k);
                    if (cnt == 6) {
                        printf("\n");
                        cnt = 0;
                    } else {
                        printf(" ");
                    }
                }
            }
        }
    }
    return 0;
}
```

### 水仙花数
```c
#include <stdio.h>

int main()
{
    int n;
    scanf("%d", &n);
    
    int first = 1;
    int i = 1;
    
    // 1. 计算位数对应的起始值（比如 n=3，first 就是 100；n=4，first 就是 1000）
    while ( i < n ) {
        first *= 10;
        i++;
    }
    
    // 2. 遍历所有的 n 位数
    i = first;
    while ( i < first * 10 ) {
        int t = i;
        int sum = 0;
        
        // 3. 拆解 i 的每一位数字
        do {
            int d = t % 10; // 取出最后一位
            t /= 10;        // 去掉最后一位
            
            // 4. 计算这一位数字的 n 次方
            int p = d;
            int j = 1;
            while ( j < n ) {
                p *= d;
                j++;
            }
            
            // 5. 把每一位的 n 次方累加到 sum 里
            sum += p;
            
        } while ( t > 0 );
        
        // 6. 判断累加结果是否等于原数字
        if ( sum == i ) {
            printf("%d\n", i);
        }
        
        i++;
    }
    
    return 0;
}
```

## 函数
### 基本语法
```c
#include <stdio.h>

// 定义函数：接收两个 int，返回一个 int
int getMax(int x, int y) 
{
    if (x > y) {
        return x; // 遇到 return，函数立刻结束，并把 x 交出去
    } else {
        return y;
    }
}

int main() 
{
    int a = 10, b = 20;
    
    // 调用函数，并把返回的结果存到 max 变量里
    int max = getMax(a, b); 
    
    printf("最大值是: %d\n", max); // 输出 20
    return 0;
}
```
如果无返回值则
```c
void printLine()     // 无返回值，无参数
{
    printf("------------------\n");
}
// 但如果函数声明在开头没有参数，但后续调用函数时传入参数，编译器会默认是int
// 所以如果写函数声明没有参数就写void f(void),否则就把参数写全，如void f(int , int ) 这种无参数名称的只能在声明里写

void printNarcissistic(int n) 
{
    // 无返回值，有参数
}
```
也可直接在开头加个声明，函数体在下面写
```c
#include <stdio.h>

int add(int a, int b); // 👈 这叫函数声明（只写头，加个分号，告诉编译器有这个函数）

int main() {
    printf("%d\n", add(2, 3));
    return 0;
}

// 👇 真正的函数定义在下面
int add(int a, int b) {
    return a + b;
}
```

### 值传递
比如你想写一个交换数字的函数
```c
void swap(int x, int y) { // 这里的 x 和 y 只是接收到复印件
    int t = x;
    x = y;
    y = t;
    // 此时，x和y交换值。
}
```
但是，当你调用 swap(a, b); 时，C 语言是怎么做的呢？它不会把真正的 a 和 b 直接递过去。
它做的是：复制。当 swap 函数执行完，复印件 x 和 y 被销毁了。而 main 函数里真正的原件 a 和 b，根本不知道复印件上发生了什么

那怎样才能直接修改原件呢？告诉它原件存放的地址。在 C 语言里，这就叫传递指针（指针传递）。
我们需要把 a 和 b 的内存地址传给函数。函数拿到地址后，顺藤摸瓜找到原件的内存，把里面的东西换掉。
```c
#include <stdio.h>

// 参数变成了 int *x，表示接收的是“地址”
void swap(int *x, int *y) {
    int t = *x; // *x 的意思是：顺着地址 x，找到里面的值（即 a 的值 10）
    *x = *y;    // 把地址 y 里面的值，放到地址 x 里面
    *y = t;     // 把 t 的值，放到地址 y 里面
}

int main() {
    int a = 10;
    int b = 20;
    
    printf("交换前: a=%d, b=%d\n", a, b);
    
    // 注意：调用的时候，要加上 & 符号，把 a 和 b 的地址传进去
    swap(&a, &b); 
    
    printf("交换后: a=%d, b=%d\n", a, b); // 此时就真的交换了！
    
    return 0;
}
```
### 这又可以引入一个定义——本地变量
就像上面所示，x和y只是swap函数里的本地变量，离开这个块就不存在了
在平常使用的if等等语句中也是如此
```c
    if (a > b)
    {
        int i = 0;
    }
    printf("%d", i);  // 这里会报错，因为i只是if里面的本地变量

    {
        int j = 1;    // 出了这个大括号再调用j也会报错，大括号没有依附任何语句在c语言中是可以的，
    }
```

### static 关键字

#### static 是什么

`static` 是 C 语言里的“静态”存储类说明符。它不是数据类型，而是用来改变变量或函数的**生存期**和**可见范围（作用域）**的。

一句话先记住它最核心的规律：

- **写在函数里面**：管**活多久**（把本地变量的生存期拉长到整个程序结束，离开函数也不销毁）
- **写在函数外面**：管**谁能看见**（把全局变量或函数锁死在当前 `.c` 文件里，别的文件访问不到）

#### 1. 修饰本地变量（最常用）

上面刚说过，普通本地变量离开函数就会被销毁，下次调用再重新创建。给本地变量加上 `static` 后，它就成了**静态本地变量**，会改存到静态存储区（全局内存区域）：

- **离开函数不销毁**：生存期变成整个程序运行期间，下次再进这个函数时，它会记住上一次留下的值
- **作用域不变**：仍然只能在当前函数或大括号内部使用，函数外面还是访问不到
- **只初始化一次**：初始化语句不会每次进函数都重新执行；如果不写初值，系统会自动初始化为 `0`（普通本地变量不初始化则是随机垃圾值）

```c
#include <stdio.h>

void test()
{
    int a = 0;          // 普通本地变量：每次进函数都重新变成 0
    static int b = 0;   // 静态本地变量：只在第一次初始化为 0，之后一直保留上一次的值

    a++;
    b++;
    printf("a = %d, b = %d\n", a, b);
}

int main()
{
    test();  // 输出: a = 1, b = 1
    test();  // 输出: a = 1, b = 2
    test();  // 输出: a = 1, b = 3
    return 0;
}
```

实际写代码时，常见用来给函数做**调用次数统计**、缓存只算一次的结果，或者保存局部状态又不想把变量暴露成全局变量。

#### 2. 修饰全局变量

定义在所有函数外面的变量叫全局变量，默认整个项目的所有 `.c` 文件都能通过 `extern` 访问它。加上 `static` 变成**静态全局变量**后：

- 生存期本来就是整个程序，这一点没变
- **可见范围被限制在当前这一个 `.c` 文件内**，别的 `.c` 文件就算写了 `extern` 也看不到它
- 好处是多人或多文件写项目时，不同 `.c` 文件里可以起相同的变量名，不会互相冲突

```c
// 文件 a.c
static int secret_count = 0;  // 只有 a.c 里的函数能用，b.c 里用 extern 也访问不到
```

#### 3. 修饰函数

C 语言里的函数默认也是全局可见的，其他 `.c` 文件只要声明了就能调用。在函数返回类型前加上 `static` 就成了**静态函数（内部函数）**：

- 只能在**当前 `.c` 文件内部**调用，对其他文件隐藏
- 多文件拆 `.h` / `.c` 时（进阶篇里的可变数组会用到），通常只把对外暴露的接口写进 `.h`，而内部自己用的小工具函数都加上 `static`，把实现细节藏在“后厨”里

```c
// 文件 array.c
static void helper()
{
    // 只给 array.c 内部调用，不对外暴露
}
```

#### 常见坑点与速记

- **初值必须是编译期常量**：C 语言里 `static` 变量的初始化是在程序运行前完成的，所以可以写 `static int x = 10;`，但**不能**写 `static int x = n;`（其中 `n` 是普通变量或函数参数）
- **默认初值为 0**：没写 `= ...` 的 `static` 变量默认就是 `0`（指针默认是 `NULL`），但为了代码好读，还是建议显式写出来
- **三句话速记**：
  - `static` 局部变量：作用域不变（局部），生存期拉长（全局），保留上次的值
  - `static` 全局变量：生存期不变（全局），作用域缩小（仅当前 `.c` 文件）
  - `static` 函数：仅当前 `.c` 文件可调用，用来隐藏内部实现

### 函数里面的逗号运算
如f((a,b))就是在调用函数中进行逗号运算，只传入了b一个值

### 注意
c语言中，函数里不允许嵌套另一个函数，但可以在函数中放另一个函数的声明

## 数组
### 定义一个数组
<类型> 变量名称[元素数量];  // 其中元素数量必须是编译时刻确定的字面量，必须是整数
    - 如int grades[100];  double weight[20];
以下演示数组的基本用法
```c
#include <stdio.h>

int main()
{
    const int NUMBER = 10; // 定义常量 NUMBER，表示统计的数字范围是 0~9
    int x;
    int count[NUMBER]; // 这里的 NUMBER 会被直接替换成 10
    int i;

    // 1. 初始化数组：把每个桶里的数都清零
    for ( i=0; i<NUMBER; i++ ) {
        count[i] = 0;
    }

    // 2. 读取数据并统计
    scanf("%d", &x);
    while ( x != -1 ) {
        if ( x>=0 && x<=9 ) {
            count[x]++; // 核心逻辑：输入的数字是几，对应的数组下标就加1
        }
        scanf("%d", &x); // 继续读下一个数
    }

    // 3. 遍历输出结果
    for ( i=0; i<NUMBER; i++ ) {
        printf("%d:%d\n", i, count[i]);
    }

    return 0;
}
```

### 数组的集成初始化
```c
    int a[] = {2,3,7,5,9,1,14,};  // 这种方法编译器默认[]中的数是后面的个数
    // 末尾加逗号不影响程序运行，加逗号可以方便后面加数，也可以用来装一装（七 八十年代的计算机书都习惯加逗号）
    int a[10] = {2};   // 这种情况就是只有第一个是2，后面9个全是0
    int count[10] = {0};   // 把所有元素都赋成0
    int a[10] = {
        [0] = 2, [2] = 3,6,   // 只有c99可以这么写，意思是第一个是2，第三个是3，第四个是6，其他全是0
    };
```

- **不可以**int a[] = {....}; int b[] = a; 不能这样让数组的内容赋给数组
- 但是for (i = 0; i < length; i++){ b[i] = a[i]; }是可以的

### 数组的大小
- sizeof给出整个数组所占内容的大小，单位是字节
- sizeof(a[0])给出数组中单个元素的大小，于是相除就得到了数组的单元个数
```c
    for( i = 0; i < sizeof(a)/sizeof(a[0]); i++)   // 这样就保证不会超出数组的范围
```

### size_t 类型

新手看到 `size_t` 经常误以为它是一个函数，其实 **`size_t` 不是函数，而是 C 标准库定义的一个“无符号整数类型”**（用 `typedef` 起的类型别名，定义在 `<stddef.h>` 中；平时只要写了 `<stdio.h>`、`<stdlib.h>` 或 `<string.h>` 就会顺带引入）。

- **它是干嘛的**：专门用来表示**内存字节大小、数组长度、元素个数**。凡是涉及“有多大、有多少个”的地方，标准库几乎全用它：
  - `sizeof(...)` 运算符算出来的结果，类型就是 `size_t`（比如上面 `sizeof(a) / sizeof(a[0])` 的结果就是 `size_t`）；
  - 后面会学到的 `malloc(size_t size)`、`size_t strlen(const char *s)`、`qsort(...)`、`memcpy(...)` 都用它来传大小或长度。
- **为什么不用 `int` 直接表示长度？**
  1. 长度和字节数**不可能为负数**，用无符号类型能把表示范围扩大一倍；
  2. 它会**自动适配平台位数**：32 位系统上通常是 4 字节无符号整数，64 位系统上通常是 8 字节无符号整数，能装得下超过 2GB 的超大数组，而普通 `int` 只有 4 字节装不下。
- **怎么打印**：`printf` 打印 `size_t` 时，占位符要用 **`%zu`**（`z` 表示 `size_t` 长度，`u` 表示无符号十进制整数），不要用 `%d`。

```c
#include <stdio.h>

int main(void)
{
    int a[] = {10, 20, 30, 40, 50};

    // sizeof 的结果是 size_t 类型，所以数组字节数和元素个数都适合用 size_t 接住
    size_t totalBytes = sizeof(a);
    size_t len = sizeof(a) / sizeof(a[0]);

    // 打印 size_t 必须用 %zu
    printf("总字节数 = %zu，元素个数 = %zu\n", totalBytes, len);

    // 正序遍历：把循环变量 i 也设为 size_t，避免和 len 比较时出现有符号/无符号混比警告
    for (size_t i = 0; i < len; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 10 20 30 40 50

    // 倒序遍历的正确写法：先判断 i > 0，再把 i 减 1 进入循环体（依次取 4, 3, 2, 1, 0）
    for (size_t i = len; i-- > 0; ) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 50 40 30 20 10

    return 0;
}
```

- **两个最容易踩的坑**：
  1. **倒序循环千万别写 `for (size_t i = len - 1; i >= 0; i--)`**：因为 `size_t` 是无符号数，**永远 `>= 0`**！当 `i` 为 `0` 再执行 `i--` 时，它不会变成 `-1`，而是直接下溢回绕成一个超大正数（64 位下是 `18446744073709551615`），导致死循环甚至数组越界崩溃。倒序用 `for (size_t i = len; i-- > 0; )`，或者小数组直接用有符号 `int` 就行。
  2. **不要拿负数 `int` 直接和 `size_t` 比大小**：比如写 `if (-1 < sizeof(int))`，C 语言会先把 `-1` 自动转成无符号的 `size_t`（变成超大数），结果反而判定为**假**！日常尽量保持比较两边类型一致。

### 自定义search函数
```c
#include <stdio.h>

// 自定义 search 函数
// 参数1：要查找的数组
// 参数2：数组的长度（重点！后面会解释为什么必须传）
// 参数3：要寻找的目标数字
// 返回值：如果找到，返回该数字在数组中的下标；如果没找到，返回 -1
int search(int arr[], int size, int target) {
    for (int i = 0; i < size; i++) {
        if (arr[i] == target) {
            return i; // 找到了，立刻返回当前下标
        }
    }
    return -1; // 循环结束都没找到，返回 -1
}

int main() {
    int numbers[] = {10, 20, 30, 40, 50};
    int target = 30;
    
    // 调用函数：传入数组、数组大小、目标值
    int index = search(numbers, 5, target);
    
    if (index != -1) {
        printf("找到了！%d 在下标 %d 处。\n", target, index);
    } else {
        printf("没找到 %d。\n", target);
    }
    return 0;
}
```
因为数组arr在传入search函数时传入的实际上是指针 `int *arr` （传入arr[10]是一样的，只传入首地址）,所以需要再传一个长度

### 利用数组重写素数的程序
利用数组，判断是否是素数的效率会高很多，下面既看数组的用法也看思路
```c
#include <stdio.h>

int main()
{
    const int maxNumber = 25;
    int isPrime[maxNumber];
    int i, x;

    // 1. 初始化：假设 0 到 24 所有的数都是素数（标记为 1）
    for (i = 0; i < maxNumber; i++)
    {
        isPrime[i] = 1;
    }

    // 2. 核心筛法：从 2 开始，把它的倍数全部标记为非素数（标记为 0）
    for (x = 2; x < maxNumber; x++)
    {
        if (isPrime[x])  // 如果 x 没有被前面的数筛掉（依然是 1）
        {
            for (i = 2; i * x < maxNumber; i++)
            {
                isPrime[i * x] = 0; // 把 x 的倍数（i*x）全部标记为 0
            }
        }
    }

    // 3. 输出：遍历数组，只要值还是 1 的，就是素数
    for (i = 2; i < maxNumber; i++)
    {
        if(isPrime[i])
        {
            printf("%d\t", i);
        }
    }
    printf("\n");

    return 0;
}
```

- 数组中a+i等于&a\[i\]，因为a退化成首元素的指针，加i是到第i个元素的地址

- &a+1：&a代表的是整个数组的地址（类型是int(\*)\[5\]），所以&a+1会跳过整个数组的大小

- void\*指针不能进行加减运算，因为不知道步长是多少。但在某些编译器里（如gcc），它默认当成char\*，每次加1

## 二维数组
### 初识二维数组
二维数组的遍历因为是二维所以需要两层循环，我们更喜欢把第一层看为行（横着的），第二层看为列（竖着的）
```c
    for ( i = 0; i < 3; i++)
    {
        for ( j = 0; j < 5; j++)
            {
                a[i][j] = i * j;
            }
    }
```

### 二维数组的初始化
二维数组的初始化时，行数可由编译器来数，但列数必须给出，省略表示补0
每行一个{},用逗号分隔（和前面一样，最后的逗号可以存在）。
```c
    int a[][5] = {
        {0,1,2,3,4},
        {2,3,4,5,6},
    };
```

### 二维数组实例
用二维数组判断井字棋胜负
```c
#include <stdio.h>

int main()
{
    const int size = 3;
    int board[size][size];
    int i, j;
    int num0fX, num0fO;
    int result = -1;    // -1 means no winner, 0 means X wins, 1 means O wins

    // 读入棋盘数据
    for ( i = 0; i < size; i++)
    {
        for ( j = 0; j < size; j++)
        {
            scanf("%d", &board[i][j]);   // 记得要加 & 符号
        }
    }

    // 检查行和列
    for ( i = 0; i < size; i++)
    {
        int row_num0fO = 0, row_num0fX = 0;
        int col_num0fO = 0, col_num0fX = 0;
        for ( j = 0; j < size; j++)
        {
            // 检查第 i 行
            if (board[i][j] == 1)
            {
                row_num0fX++;
            }
            else
            {
                row_num0fO++;
            }

            // 检查第 i 列
            if (board[j][i] == 1)
            {
                col_num0fX++;
            }
            else
            {
                col_num0fO++;
            }
        }

        // 内层循环结束后，判断第 i 行和第 i 列是否有赢家
        if (row_num0fX == size || col_num0fX == size)
        {
            result = 1; // X wins
            break;
        }
        if (row_num0fO == size || col_num0fO == size)
        {
            result = 0; // O wins
            break;
        }
    }

    // 检查主对角线
    if (result == -1)
    {
        num0fX = 0;
        num0fO = 0;
        for ( i = 0; i < size; i++)
        {
            if (board[i][i] == 1)
            {
                num0fX++;
            }
            else
            {
                num0fO++;
            }
        }
        if (num0fX == size || num0fO == size)
        {
            result = (num0fX == size) ? 1 : 0;
        }
    }

    // 检查副对角线
    if (result == -1)
    {
        num0fX = 0;
        num0fO = 0;
        for ( i = 0; i < size; i++)
        {
            if (board[i][size - 1 - i] == 1)
            {
                num0fX++;
            }
            else
            {
                num0fO++;
            }
        }
        if (num0fX == size || num0fO == size)
        {
            result = (num0fX == size) ? 1 : 0;
        }
    }

    // 输出结果
    if (result == 1)
    {
        printf("X wins\n");
    }
    else if (result == 0)
    {
        printf("O wins\n");
    }
    else
    {
        printf("No winner\n");
    }

    return 0;
}
```
## 指针
### 指针定义
**指针就是保存地址的变量**，如int \*p = &i;就是把i的地址赋给了p，可以说p指向i

另外一种定义方法是int\* p； // 星号靠左靠右都可以

虽然int\*/int \*确实是一个完整的指针类型（比如用于typedef或强制转换），但在**连续声明变量**时(比如int\* p,q;)，\*仅仅修饰紧挨着它的p；所以int\* p,q;中的**q 还是一个普通的整形**。所以尽量把\*靠右写不容易引起歧义

### 函数中的指针
我想要在调用函数时得到外面的值就可以使用指针
```c
    void f(int *p);
    // 在被调用时得到了某个变量的地址
    int i = 0; f(&i);   // 会把i的地址传给p这个指针
    // 在这个函数里面可以通过这个指针访问外面的这个i
    // p存的是地址，占8个字节，所以不能用%d输出，会直接截断，要用%p
```
来一个小例子
```c
#include <stdio.h>

void f(int *p);

int main()
{
    int i = 6;
    printf("&i = %p\n", &i);
    f(&i);
    printf("函数改完i的值为：%d\n", i);  //因为f函数里面让*p = 10;所以i就直接被顺着地址顺藤摸瓜的改变了值

    return 0;
}

void f(int *p)
{
    printf(" p = %p\n", p);  // 变量p存的是i的地址，而%p则是专门打印指针的格式符，输出十六进制内存地址，如果想看没有0x的输出长什么样，可以用printf("%lx\n",(unsigned long)p);把p强制转换成lx格式输出，但不建议这么做
    printf("*p = %d\n", *p);  // 加上星号*p的本质就是解引用，拿着p存的地址去找这个地址的值，而这个值是int,所以用%d

    *p = 10;  // 直接找到i的地址，让那里存着的值改为10
}
```
所以scanf函数里面有&的原因，就是要把值传到所在的地址，如果没有&，他就回去找6这个地址并存进去（假设i = 6;），所以编译不一定会报错，但是运行一定会出错
另外一个例子可以去看函数里面的值传递那节的swap函数

在函数中的另外一个应用：如果函数返回的是运算状态，那么运算的结果就可以用指针返回
```c
#include <stdio.h>

int divide(int a, int b, int *result);  // 这里的result就是要返回的值

int main()
{
    int a = 4;
    int b = 2;
    int c;
    if ( divide(a,b,&c) )
    {
        printf("%d / %d = %d\n", a, b, c);
    }
    
    return 0;
}

int divide(int a, int b, int *result)   // 这个函数用来返回状态，给if语句判断除法有没有意义；并计算出结果
{
    int ret = 1;   // 这里的ret是要返回的运算状态
    if ( b == 0) ret = 0;
    else
    {
        *result = a/b;
    }
    return ret;   // 函数只返回状态，而运算的值用地址来改
}
```

### 注意
任何一个地址变量在没有得到实际变量的地址之前，**不能通过\*去访问任何数据**
```c
    int *p;    // 此时没有给p赋任何地址，没有赋值默认是一串随机的值，所以此时这个指针指向一个随机的地址
    *p = 0;   // 这时就相当于往那个随机的地址进行赋值，如果碰巧碰到了不能进行修改的地址那么程序就有可能报错崩溃
```

### 指针和数组
如果我们在main函数里面定义一个数组a[]，并输出sizeof(a),结果就是正常的数组里面所有元素的大小
但是如果另外定义一个函数，传入int a[]，再输出sizeof(a)就只有8（32位架构下是4），这是因为**传入的实际上是这个数组的地址**，所以在传入时写int \*a也是可以的，在函数里也可以正常对数组进行修改（如a[0] = 10;）

- a\[0\]是一个数组，数组的地址是常量地址 ，不可被修改，所以a\[0\] = "xxx"是不允许的："xxx"是一串字符串，它在内存的只读区，它的首地址本质上是一个指针

以下写法都是等价的
```c
int sum(int *ar, int n);
int sum(int *, int);
int sum(int ar[], int n);
int sum(int [], int);
```

数组变量本身表达地址，所以：
  1.int a[10]; int \*p = a;  // 无需用&取地址，a == &a[0]

  2.但是数组的单元表达的是变量，需要用&取地址

  3.下面的操作也是可以实现的
```c
    int a = 0;
    int *p = &a;
    printf("*p = %d\n", *p);
    // []运算符可以对数组做，也可以对指针做：p[0] <==> num[0]  (这里的num是数组)
    printf("p[0] = %d\n", p[0]);   // 这样也可以正常输出，相当于把a看成一个数组，p[0]就是看成a的地址的第一个单元
    // 实际上编译器在底层会把它翻译成*(p+0),所以完全等价于*p 
    // 但是如果往后写，写成p[1]，编译器就会把它翻译成*(P+1)，假设a的内存地址是0x1000,那么*(P+1)就意味着让指针往后移动一个int的大小，所以指向了0x1004;*(P+1)就会在这里面取数据
```

  4.\*运算符也可以对数组做：\*a == a[0]

  5.**数组变量是 const 的指针，不能被赋值**：int a[] <==> int \* const a=...
```text
现在假如我想让一个数组等于另一个数组
int a[] = {1,2,3};
int b[] = a;
这个写法是不允许的，因为a是个固定的“门牌号”（常量指针），b = a;的意思就是把a的门牌号拆了，换成b的门牌号。数据是一块连续的内存实体，不能把整个实体“搬家”

但是普通指针可以，它想指哪指哪
int *p = a;
p = b;  // 完全可以
```
绝大多数的使用情况下，把数组当成指针来理解是完全没有问题的，但是数组是一个实体，真实占用了内存；而指针只是写着地址的小纸条，它只存了一个地址
相当于数组是一个房子，而指针是门牌号

### 数组指针（以及和指针数组的区别）

上面讲的 `int *p = a;` 指向的是数组里的**单个元素**（`p + 1` 挪 1 个 `int`，即 4 字节）。如果想要一个指针直接指向**整个一维数组**（或者二维数组里的**一整行**），就要用到**数组指针**。

#### 1. 语法与核心区别：括号不能省！

因为 `[]` 的优先级比 `*` 高，有没有括号完全是两种东西：

| 写法 | 名称 | 本质是什么 | `p + 1` 跨多大 |
| :--- | :--- | :--- | :--- |
| `int (*p)[5];` | **数组指针**（指向数组的指针） | **1 个指针**，指向一个“含 5 个 `int` 的数组” | 跳过**一整组**（`5 * sizeof(int) = 20` 字节） |
| `int *p[5];` | **指针数组**（装指针的数组） | **1 个数组**，里面装了 5 个 `int *` 指针 | —（`p` 是数组名，后面字符串数组里很常见） |

一句话记法：**看谁先和 `p` 结合**——`(*p)[5]` 先和 `*` 结合，所以本质是**指针**；`*p[5]` 先和 `[5]` 结合，所以本质是**数组**。

#### 2. 常见用法（一维整体 & 二维数组传参）

数组指针最常用的地方，就是**指向二维数组的行**，以及**把二维数组传进函数**（这就能解释为什么二维数组传参时可以省行数，但**列数必须写死**——编译器要知道 `p + 1` 一次跳几列）：

```c
#include <stdio.h>

// 形参 int (*p)[4] 就是一个数组指针，指向“含 4 个 int 的一整行”
// 下面这种写法和 void printMatrix(int p[][4], int rows) 完全等价
void printMatrix(int (*p)[4], int rows)
{
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < 4; j++) {
            // p + i 跳过 i 行，*(p + i) 拿到第 i 行首地址，再 + j 拿到第 j 列
            // 所以 p[i][j] 和 *(*(p + i) + j) 完全等价
            printf("%2d ", p[i][j]);
        }
        printf("\n");
    }
}

int main(void)
{
    // 用法 1：指向一维数组整体（呼应前面数组里的 &a + 1）
    int arr[5] = {10, 20, 30, 40, 50};
    int (*pArr)[5] = &arr;        // 注意：必须写 &arr（整个数组的地址），不能直接写 arr
    printf("(*pArr)[2] = %d\n", (*pArr)[2]); // 输出 30（先解引用拿到整个数组，再取下标 2）

    // 用法 2：指向二维数组（二维数组名 matrix 退化后，本身就是指向第 0 行的数组指针）
    int matrix[2][4] = {
        {1, 2, 3, 4},
        {5, 6, 7, 8}
    };
    int (*pRow)[4] = matrix;      // 这里不用加 &，matrix 的类型就是 int (*)[4]
    printf("第 2 行第 3 列: %d\n", pRow[1][2]); // 输出 7

    printMatrix(matrix, 2);
    return 0;
}
```

#### 3. 容易踩的 3 个坑

1. **一维数组赋值要加 `&`**：`int arr[5];` 里 `arr` 退化后是 `int *`（指向首元素），`&arr` 才是 `int (*)[5]`（指向整个数组），所以写 `int (*p)[5] = &arr;`。
2. **列数必须严格一致**：`int (*p)[4]` 只能接每行 4 列的二维数组，不能去接 `int m[2][5]`，因为两者步长不同。
3. **二维数组不能用二级指针 `int **` 来接**：`int **` 指向的是“存着指针的数组”（指针数组），而二维数组在内存里是**一整块连续平铺的 `int`**，里面并没有存行指针，传给 `int **` 会直接报错或崩溃，正确接法就是数组指针 `int (*p)[列数]`。

### 指针和const

**1.指针是const时**

表示一旦得到某个变量的地址，不能再指向其他变量(**门牌号定死了，但房子里面的东西可以变**)
```c
    int * const q = &i;  // 注意*在const前
    *q = 26;  // OK
    q++;   // ERROR,因为门牌号定死了。如果q不是const，那么这行就会让q的地址往后移一个单元的步长，如这里是int,所以地址往后移4
```

上面所示的q++在数组里可用来遍历
```c
int a[3] = {10, 20, 30};
int *q = a; // 此时 q 指向 a[0]

printf("%d\n", *q); // 输出 10
q++;                // 指针往后挪 4 个字节，指向 a[1]
printf("%d\n", *q); // 输出 20
q++;                // 指向 a[2]
printf("%d\n", *q); // 输出 30
```

**2.所指是const时**

表示不能通过这个指针去修改那个变量（相当于一张只读房卡，这张卡可以换房间（因为p存地址，而p没有被锁），锁住的只是修改房间里的东西的权力）
```c
const int *p = &i;  // 注意*在const后
*p = 26;//ERROR!(*p)是const
i = 26;//OK
p = &j;//OK
```
const int \*p = &i;和int const \*p = &i;意思一样，都是所指的东西不能被修改（\*都在const的后面）

判断到底是**地址**不能变 还是**内容**不能变就看\*到底在const前还是后
const int \* const p;就是两者都不能变（见下文const数组）

### const的转换

总是可以把一个非const的值转换成const的
```c
void f(const int *x);  // 相当于一种guarantee，保证不会修改x的值
int a = 15;
f(&a); // ok

const int b = a;
f(&b); // OK
```
上面适用于 当要传递的参数类型比地址大的时候，这是常用的手段：既能用比较少的字节数传递值给参数，又能避免函数对外面的变量的修改

### const数组
const int a[] = {1,2,3,4,5,6,};  // 可以看为const int \* const a
- 数组变量已经是const的指针了，这里的const表明数组的每个单元都是const int
- 所以必须通过初始化进行赋值

### 保护数组值
- 因为把数组传入函数时传递的是地址，所以那个函数内部可以修改数组的值
- 为了保护数组不被函数破坏，可以设置参数为const

  int sum(const int a[],int length);

### 指针运算

- 我们之前提过，如果一个指向数组的指针+1或-1是加减一个单元的字节数（int加减4，char加减1...）

&#32;&#32;&#32;&#32;int ac\[\] = {1,2,3,};   int \*p = ac;  printf("p+1 =  %p\\n", p+1);实际上地址加了四，往后挪了一个单元

&#32;&#32;&#32;&#32;这个可以用来遍历数组，看“指针是const时”里面的例子

- 如果int ac\[\] = {1,2,3,4,5,6,};  那么int \*p = ac;  int \*p1 = &ac\[5\];  p1-p等于多少呢，结果是5，它不看地址差了多少数字，看的是差了几个单元

### \*p++

1.++的优先级高于\*

2.取出p所指的那个数据来，完事后顺便把p移到下一个位置去

3.常用于数组类的连续空间操作

```c
    int *p = ac;
    while (*p != -1){
        printf("%d\n", *p++);
    }
```

4.在某些CPU上，这可以直接翻译成一条汇编指令，跑的很快

### 指针比较

\<, \<=, ==, >, >=, !=都可以对指针做，就是比较地址的大小

### 0地址

- 你的内存中有0地址，但是0地址通常是个不能随便碰的地址

- 所以你的指针不应该具有0值

- 因此可以用0地址来表示特殊的事情：

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;返回的指针是无效的

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;指针没有被真正初始化（先初始化为0)&#32;

- NULL是一个预定义的符号，表示0地址（建议用NULL）

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;有的编译器不愿意你用0来表示0地址

### 指针的类型转换

- void\*表示不知道指向什么东西的指针

- 计算时与char\*相同(但不相通)&#32;

- 指针也可以转换类型

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;int\*p=&i;void\*q= (void\*)p;&#32;

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;这并没有改变p所指的变量的类型，而是让后人用不同的眼光通过p看它所指的变量

- 我不再当你是int啦，我认为你就是个void!

### 动态内存分配

c99之后可以用变量做数组定义的大小，那c99之前呢？用的就是动态内存分配

需要用到malloc这个函数，我们来看看怎么写

注意malloc函数返回的是void\*

```c
#include <stdio.h>
#include <stdlib.h>   // malloc函数需要用到这个标准库

int main()
{
    int number;
    int *a = 0;   // c99之前我们把这个指针当成数组来用，为什么赋0后面会讲
    int i;
    printf("输入数量：");
    scanf("%d", &number);
    // int a[number];   c99之后这么做就行了
    
    a = (int*)malloc(number*sizeof(int));   // malloc要的不是有多少单元，要的是有多少空间，多少字节
    // 因为malloc函数返回的是void*，所以要进行类型转换
    
    for (i = 0; i < number; i++)
    {
        scanf("%d", &a[i]);      // 把指针当成数组来用
    }
    
    // 如果想要逆序输出
    for ( i = number-1; i >= 0; i-- )
    {
        printf("%d ", a[i]);     // 进行数组的操作都是可以的
    }
    free(a);    // 释放malloc要来的空间

    return 0;
}
```

如果没空间了，malloc会返回0，或者叫做NULL

那我们怎样看你的系统能给你多大的空间呢？我们来写个程序看看

```c
#include <stdio.h>
#include <stdlib.h>

int main()
{
    void *ptrs[1000]; // 假设最多测 1000 次
    int cnt = 0;
    while ( cnt < 1000 && (ptrs[cnt] = malloc(100*1024*1024)) != NULL ) {
        cnt++;
    }
    printf("分配了 %d 次\n", cnt);   // 每次100MB
    // 释放内存
    for(int i=0; i<cnt; i++) free(ptrs[i]);

    return 0;
}
```

运行后可能会发现——为什么分配的内存大于我的物理内存

这是因为现代操作系统（尤其是Linux/WSL）底层运用的一个“骗术”：**虚拟内存与延迟分配**

当你调用 malloc(100\*1024\*1024) 时，操作系统其实并没有立刻去物理内存条给你割一块真实的空间，而是在虚拟地址空间记上了“这个程序申请了100MB的空间”，只要虚拟地址空间没记满（64位系统的虚拟地址空间极大，足够记几千 TB），他就会立刻返回一个非空的地址，而且你并没有写入任何数据

但是虚拟地址空间在“记账”的时候，庞大的“账本”也会占用物理内存，所以你会看到物理内存的占用也会涨

#### free()

- 要把申请来的空间还给系统，申请过的空间，最终都要还

- 只能还申请来的空间的首地址，如果在还之前进行了p++;再free(p);是不行的

- free(NULL);相当于free(0); 不会去释放0这个地址，相当于不执行，就不会报错

  所以这就是上面的程序**指针初始值赋为0**的原因，如果没有malloc或者malloc出错了，free不会出问题 （int \*p = 0;  void \*q = 0;）

  所以要**养成定义一个指针变量就赋给他一个0**

#### 常见问题

- 申请了没free -->长时间运行内存逐渐下降

- free过了再去free，一样会崩溃

- 地址变了，直接去free （p++; free(p);）

- 找不到合适的时机去free，这要去多读别人的代码，积累经验

## 字符串

字符数组：char word\[\] = {'H', 'e', 'l', 'l', 'o', '!'};

字符串：char word\[\] = {'H', 'e', 'l', 'l', 'o', '!', '\\0'};

### 字符串的定义和特点

- 以0（整数0）结尾的一串字符

  &#32;&#32;&#32;&#32;0或'\\0'是一样的，但是和'0'不同。但0是int，4字节；'\\0'是ASCII码里的0，只有1字节

- 0标志字符串的结束，但不是字符串的一部分

  &#32;&#32;&#32;&#32;计算字符串长度时不包含这个0

- 字符串以数组的形式存在，以数组或指针的形式存在

  &#32;&#32;&#32;&#32;更多是以指针的形式

  &#32;&#32;&#32;&#32;可以通过数组的方式遍历字符串

- string.h里有很多处理字符串的函数

- 不能用运算符对字符串做运算

### 字符串变量

- char \*str = "Hello";

- char word\[\] = "Hello";

- char line\[10\] = "Hello";

### 字符串常量

像"Hello"这样被双引号括起来的就是字符串常量；"Hello"会被编译器变成一个字符数组放在某处，这个数组长度为6，结尾还有个结束的0

字符串特殊在于可以通过字符串字面量(如"Hello")来初始化**字符数组**

两个相邻的字符串常量会被自动连接起来

```c
    printf("这是第一行，"
        "这是第二行");       // 由于两个字符串中间没有任何东西，所以会被连接起来变成一个字符串，输出就只有一行。

    printf("这是第一行\
这是第二行");               // 这样也是可以的，第一行后面的\就表示这个字符串还没有结束，如果第二行前面有空格/Tab，也会被当成字符串的一部分
```

char \*s = "Hello,world!";

- s是一个指针，初始化为指向一个字符串**常量**

  &#32;&#32;&#32;&#32;由于这个常量所在的地方，所以实际上s是const char \*s，但由于历史的原因，编译器接受不带const的写法  (看printf("s = %p\\n", s);会看到s的地址比其他变量小很多)

  &#32;&#32;&#32;&#32;如果试图对s所指的字符串做写入会导致严重的后果

- 如果需要修改字符串，应该用数组：char s\[\] = "Hello,world!";

- 如果两个字符串内容相同，那么两个字符串会指向同一个地址

  &#32;&#32;&#32;&#32;char \*s = "Hello", \*t;   t = s; 没有给t一个新的内容，而是让t指向s所指的地址



要构造字符串用数组，要处理字符串用指针

注意：char\*不一定是字符串，他有可能是单个字符' '，可能末尾没有\\0

### 字符串的输入输出

字符串的输入没有&，因为字符串就是数组

char word\[8\];  scanf("%s", word);



如果输入超过定义时的单元数，那么就会把结尾的0顶掉

限制读入长度的写法就是在s前面加限制的长度，但是多出来的字符都在输入缓冲区里面，下一个scanf会从输入缓冲区中输入

scanf("%7s", word);    // 最多读7个字符

### 空字符串

- char buffer\[100\] = "";

  &#32;&#32;&#32;&#32;这是一个空字符串，buffer\[0\] == '\\0'

- char buffer\[\] = "";

  &#32;&#32;&#32;&#32;这个数组的长度只有1！只有buffer\[0\] == '\\0'

### 字符串数组

1.char \*\*a

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;a是一个指针，指向另一个指针，那个指针指向一个字符（串）

2.char a\[5\]\[10\]

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;意思是a是一个数组，a里面的每个单元是一个char \[10\]（数组）

相当于有一块黑板，黑板上面的每一行是一个单元，每一行可写10个字符，有5行

```c
#include <stdio.h>

int main() {
    // 初始化 3 个字符串，每个字符串最长 9 个字符（留一个给 '\0'）
    char a[3][10] = {
        "Apple",
        "Banana",
        "Cherry"
    };

    // 修改内容：完全合法！
    a[0][0] = 'a'; // Apple 变成了 apple

    // ❌ 重新指向不行！！！
    // 不可以a[0] = "xxx"
    
    printf("%s\n", a[1]); // 输出 Banana
    return 0;
}
```

3.char \*a\[\]

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;意思是每一个单元是一个char\*（指针），每一个单元指向另一个地方

```c
#include <stdio.h>

int main() {
    // 初始化：这里 a 数组里存的是三个字符串的首地址
    char *a[3] = {
        "Apple",
        "Banana",
        "Cherry"
    };

    // 修改指针指向：合法！让它指向别的地方
    a[0] = "New Apple"; 

    // ❌ 致命错误！不能修改内容！
    // a[0][0] = 'a';  // 崩溃！因为 "Apple" 存在只读区

    printf("%s\n", a[1]); // 输出 Banana
    return 0;
}
```

如果你的 a 是指针数组：char \*a\[3\] = {"Apple", ...};

你执行 a\[0\]\[0\] = 'x'; 会直接导致程序崩溃（段错误）。

因为 "Apple" 存在只读内存区，你往只读区里写 x，操作系统会直接把你干掉。



- 说句题外话，我认为比较容易搞混的点

  如果 a 是一维数组（比如 char a\[10\]），a\[0\] 就是格子（值），而不是地址（a 才是地址，&a\[0\] 才是地址。）

  那为什么在二维数组 char a\[3\]\[10\] 里，a\[0\] 变成了地址，而 a\[0\]\[0\] 才是格子呢？因为 a\[0\] 不再是一个元素，而是数组名，所以它在绝大多数情况下，就退化成了地址（代表这个长度为 10 的子数组的首地址）。

  a\[0\]\[0\] 就等于 “在这个一维数组里，提取第 0 个元素”。所以变为了值

| 表达式 | 类型 | 本质是什么 | `a[0]="xxx"` 或 `a[0][0]="xxx"` 为什么错？ |
| :--- | :--- | :--- | :--- |
| `a` | `char (*)[10]` | 整个大黑板的首地址 | 数组名，地址锁死，不可重新赋值。 |
| `a[0]` | `char *` (退化为指针) | 第一行的首地址（地皮） | 类型匹配，但数组名不可修改（你不能换掉第一行）。只能用 `strcpy` 往里抄内容。 |
| `a[0][0]` | `char` | 第一行第一列的单个格子 | 类型不匹配！ 试图把 8 字节的指针 `"xxx"`，硬塞进 1 字节的 `char` 里。 |

指针数组的例子

```c
#include <stdio.h>

int main() {
    printf("请输入月份：");
    int month;
    scanf("%d", &month);

    // 定义一个指针数组，里面存了 12 个字符串的地址
    // 加上 const 是好习惯，因为这些字符串是只读的
    const char *months[] = {
        "January", "February", "March", "April", 
        "May", "June", "July", "August", 
        "September", "October", "November", "December"
    };

    // 安全检查：确保输入在 1-12 之间
    if (month >= 1 && month <= 12) {
        // 数组下标从 0 开始，所以 1 月对应下标 0
        printf("%s\n", months[month - 1]);
    } else {
        printf("输入错误！请输入 1-12 之间的整数。\n");
    }

    return 0;
}
```

## 程序参数（命令行参数）-拓展

### 核心作用

让程序在启动时直接接收外部数据，无需等程序运行后再用 scanf 输入。常用于终端命令（如 ls -l）或自动化脚本

### 标准格式

```c
int main(int argc, char const *argv[])   // 两行是等价的
int main(int argc, char const **argv)   // 在很多现代编译器里，默认main函数的定义是这一行
```

### 参数拆解

- argc (Argument Count)：参数的总个数（整数）

- argv (Argument Vector)：指针数组，存储每个参数的具体内容（字符串）

### 运行机制（终端实例）

第一步：编译代码

gcc hello.c -o hello      # 用gcc编译器，把hello.c编译成一个叫做hello.exe的可执行文件

假设编译出的程序名为 hello，在终端输入：

.\\hello apple 100       # WSL和Linux用./  Windows用./也行，但推荐用.\\

系统会将其解析为：

- argc = 3 （共 3 个部分）

- argv\[0\] = ".\\hello" （永远是程序名本身）

- argv\[1\] = "apple" （第一个真实参数）

- argv\[2\] = "100" （第二个真实参数）

- &#32;argv\[3\] = NULL （数组最后一位固定为空指针，作为结束标志）

### 避坑点

1\. 全是字符串：argv 里存的全是字符串！哪怕输入的是数字 100，取出来也是字符串 "100"。若要计算，必须用 atoi(argv\[2\]) 转换成整数

2\. 起点是 argv\[1\]：程序名占了位置 0，所以遍历真实参数时，循环通常从 i = 1 开始

### 常用代码模板

```c
#include <stdio.h>

int main(int argc, char const *argv[]) {
    // 打印所有参数
    for (int i = 0; i < argc; i++) {
        printf("参数 %d: %s\n", i, argv[i]);
    }
    return 0;
}
```

(注：在命令行输入带空格的参数时，需加双引号，例如 .\\a.out "I love C"，系统会将其视作一个整体传给 argv\[1\]。)

## 单字符输入输出

### putchar

- int putchar(int c);

- 向标准输出写一个字符

- 返回写入成功的那个字符，EOF(-1)表示写失败

### getchar

- int getchar(void);

- 从标准输入读入一个字符

- 返回类型是int是为了返回EOF(-1)

  &#32;&#32;&#32;&#32;Windows--->Ctrl-Z   直接在输入流中插入一个特殊控制字符（ASCII码为26），当getchar读到这个字符时，被Windows的c库拦截并翻译成了EOF

  &#32;&#32;&#32;&#32;Linux--->Ctrl-D   本质是刷新缓冲区



可以体验一下，Windows就按CTRL-Z，WSL和Linux按CTRL-D结束并输出End of input reached.

```c
#include <stdio.h>

int main(void) 
{
    int ch;

    while ((ch = getchar()) != EOF) 
    {
        putchar(ch);
    }
    printf("\nEnd of input reached.\n");

    return 0; 
}
```

## 字符串函数

用这些字符串函数大多需要引入头文件 `#include <string.h>`（部分格式化、数字转换或 POSIX 扩展函数在 `<stdio.h>`、`<stdlib.h>`、`<strings.h>` 里，下面会逐一标明）。

先看一张**常用字符串函数速查表**，有个整体印象再往下逐个拆解：

| 分类 | 函数 | 头文件 | 作用 | 关键注意点 |
|---|---|---|---|---|
| 求长度 | `strlen` / `strnlen` | `<string.h>` | 计算有效长度（不含 `'\0'`） | 返回 `size_t`；`strnlen` 限制最大扫描长度防越界 |
| 比较 | `strcmp` / `strncmp` | `<string.h>` | 区分大小写比较整串 / 前 `n` 个字符 | 返回值只保证 `<0`、`0`、`>0`，不一定是 `-1`/`1` |
| 比较（忽略大小写） | `strcasecmp` / `strncasecmp` | `<strings.h>` | 不区分大小写比较整串 / 前 `n` 个字符 | POSIX 扩展；Windows MSVC 叫 `_stricmp` / `_strnicmp` |
| 拷贝 | `strcpy` / `strncpy` / `strdup` | `<string.h>` | 拷贝或动态复制字符串 | `strncpy` 截断时不自动补 `'\0'`；`strdup` 用完要 `free` |
| 拼接 | `strcat` / `strncat` / `snprintf` | `<string.h>` / `<stdio.h>` | 追加拼接 / 格式化安全拼接 | `strncat` 第三参是**剩余可追加字符数**，不是总容量 |
| 查字符 | `strchr` / `strrchr` / `strpbrk` | `<string.h>` | 找单字符（左/右）或字符集合 | 找不到返回 `NULL`，解引用前务必判空 |
| 查子串 | `strstr` / `strcasestr` | `<string.h>` | 查找子串首次出现位置 | `strcasestr` 是 GNU 扩展，Windows 默认没有 |
| 分割 | `strtok` / `strtok_r` | `<string.h>` | 按分隔符把字符串切成多段 | **会修改原字符串**，不能传字符串字面量 |
| 数字互转 | `atoi` / `strtol` / `strtod` | `<stdlib.h>` | 字符串转整数 / 浮点数 | 工程里优先用 `strtol`/`strtod`，能检错和防溢出 |
| 内存块操作 | `memcpy` / `memmove` / `memset` / `memcmp` | `<string.h>` | 按指定字节数拷贝/移动/填充/比较 | 不遇 `'\0'` 停止，适合任意数组与结构体 |

---

### strlen / strnlen（求长度）

- **函数声明**：
  - `size_t strlen(const char *s);`
  - `size_t strnlen(const char *s, size_t maxlen);`（POSIX / C11 常见扩展）
- **含义**：
  - 返回值类型 `size_t`，是专门用来表示“大小”或“长度”的无符号整数类型（打印用 `%zu`）；
  - 参数 `const char *s` 是字符指针，`const` 保证函数只读不改原字符串；
  - `strlen` 从首地址一路往后数，**遇到第一个 `'\0'` 就停**，返回的是有效字符个数（**不包含 `'\0'`**）；
  - `strnlen` 最多只扫描前 `maxlen` 个字节：如果在前 `maxlen` 字节里没遇到 `'\0'`，就直接返回 `maxlen`，能防止未以 `'\0'` 结尾的外部缓冲区被一路读越界。

我们先来写一个自己的 `strlen` 函数试试：

```c
size_t mylen(const char *s)
{
    size_t idx = 0;
    while (s[idx] != '\0') {
        idx++;
    }
    return idx;
}
```

**高频踩坑点**：

1. **`strlen` 和 `sizeof` 完全不是一回事**：
   - `char buf[20] = "hello";`：`strlen(buf)` 是 **`5`**（有效字符数），`sizeof(buf)` 是 **`20`**（整个数组占的内存字节数）；
   - `char *p = "hello";`：`strlen(p)` 是 **`5`**，`sizeof(p)` 是 **`8`**（64 位下指针本身的大小，和字符串长短无关）。
2. **不要拿两个 `strlen` 直接相减判断大小**：
   - 因为 `strlen` 返回无符号 `size_t`，写 `if (strlen(a) - strlen(b) < 0)` **永远为假**（无符号数减出负数会下溢回绕成超大正数）！
   - 正确写法：`if (strlen(a) < strlen(b))`。
3. **不要把 `strlen(s)` 放进循环条件里反复调用**：
   - `for (size_t i = 0; i < strlen(s); i++)` 每轮都要把字符串重新扫一遍，时间复杂度从 `O(n)` 退化成 `O(n²)`；
   - 正确做法是先用变量接住：`size_t len = strlen(s); for (size_t i = 0; i < len; i++)`。

---

### strcmp / strncmp / strcasecmp / strncasecmp（比较大小）

这一组全部用于**按字典序（逐字节比较无符号 ASCII 码）比较两个字符串**，不要用 `s1 == s2`（那是在比两个指针地址是不是同一个，不是比内容！）。

- **函数声明**：
  - `int strcmp(const char *s1, const char *s2);` —— 区分大小写，比较完整字符串
  - `int strncmp(const char *s1, const char *s2, size_t n);` —— 区分大小写，**最多只比较前 `n` 个字符**（常用于判断前缀）
  - `int strcasecmp(const char *s1, const char *s2);` —— **不区分大小写**，比较完整字符串
  - `int strncasecmp(const char *s1, const char *s2, size_t n);` —— **不区分大小写**，最多比较前 `n` 个字符
- **返回值规则（四者完全一致）**：
  - **`== 0`**：两个字符串相等（或前 `n` 个字符相等）；
  - **`> 0`**：`s1 > s2`（第一个不同字符的 ASCII 码 `s1` 更大，或 `s1` 更长）；
  - **`< 0`**：`s1 < s2`。
  - ⚠️ **千万别写 `if (strcmp(a, b) == 1)` 或 `== -1`**：C 标准**只保证正、负、零**，不同编译器/系统下可能返回实际差值（例如 `'c' - 'a'` 返回 `2`），也可能返回 `1`/`-1`。一律用 `== 0`、`> 0`、`< 0` 判断！

我们先写一个自己的 `strcmp` 看看底层是怎么比的：

```c
int mycmp(const char *s1, const char *s2)
{
    while (*s1 == *s2 && *s1 != '\0') {
        s1++;
        s2++;
    }
    // 转成 unsigned char 再相减，避免遇到大于 127 的字节（如中文 UTF-8）时被当成负数
    return (unsigned char)*s1 - (unsigned char)*s2;
}
```

就是从第一位开始找不一样的，找到第一个不一样的字符就比较 ASCII 码大小并输出相减的结果。

**关于 `strcasecmp` / `strncasecmp` 的跨平台注意**：
- 这两个函数属于 **POSIX 标准扩展**（不是严格 ISO C 标准库）：
  - 在 **Linux / macOS / MinGW(GCC)** 下声明在 `<strings.h>`（注意比 `<string.h>` 多一个 `s`）；
  - 在 **Windows Visual Studio (MSVC)** 下叫 **`_stricmp`** 和 **`_strnicmp`**，声明在 `<string.h>` 里。
- 想一份代码在 Windows 和 Linux 都能直接编译，可以在文件顶部加两行宏映射：

```c
#include <stdio.h>
#include <string.h>
#ifdef _MSC_VER
  #define strcasecmp  _stricmp
  #define strncasecmp _strnicmp
#else
  #include <strings.h>
#endif

int main(void)
{
    // 1. strcmp：严格区分大小写（'A'=65, 'a'=97，所以 "Apple" < "apple"）
    printf("strcmp:      %d\n", strcmp("Apple", "apple"));      // 负数 (< 0)

    // 2. strncmp：判断前缀特别好用（只看前 8 个字符是不是 "https://"）
    const char *url = "https://northcedar.top";
    if (strncmp(url, "https://", 8) == 0) {
        printf("strncmp:     是 HTTPS 链接\n");
    }

    // 3. strcasecmp：忽略大小写比较（比如判断用户输入 yes / YES / Yes）
    const char *ans = "YeS";
    if (strcasecmp(ans, "yes") == 0) {
        printf("strcasecmp:  用户输入了同意\n");
    }

    // 4. strncasecmp：忽略大小写判断前缀（比如 HTTP 请求头 "Content-Type:"）
    const char *header = "content-type: application/json";
    if (strncasecmp(header, "Content-Type:", 13) == 0) {
        printf("strncasecmp: 命中 Content-Type 头\n");
    }

    return 0;
}
```

---

### strcpy / strncpy / strdup（拷贝与复制）

- **函数声明**：
  - `char *strcpy(char *restrict dst, const char *restrict src);`
    - 把 `src` 连同结尾的 `'\0'` 一起拷贝到 `dst`；
    - `restrict`（C99）表明 `src` 和 `dst` 指向的内存**不能重叠**（如果可能重叠，改用 `memmove`）；
    - 返回 `dst` 的首地址，方便链式调用。
  - `char *strncpy(char *restrict dst, const char *restrict src, size_t n);`
    - 最多从 `src` 拷贝 `n` 个字节到 `dst`。
  - `char *strdup(const char *s);`（POSIX，并已纳入 C23 标准；Windows MSVC 叫 `_strdup`）
    - 自动 `malloc(strlen(s) + 1)` 并拷贝一份新字符串，返回新地址（失败返回 `NULL`，**用完必须 `free()`**）。

用 `malloc` + `strcpy` 动态复制一个字符串：

```c
char *dst = (char *)malloc(strlen(src) + 1);
if (dst != NULL) {
    strcpy(dst, src);
}
```

手写一个自己的 `strcpy` 看看原理：

```c
char *macpy(char *dst, const char *src)
{
    // int idx = 0;
    // while (src[idx]) {
    //     dst[idx] = src[idx];
    //     idx++;
    // }
    // dst[idx] = '\0';    // 数组的写法
    char *ret = dst;
    while ((*dst++ = *src++))
        ;   // 指针的写法：当遇到 '\0' 时已一并复制进 dst，不要再额外写 *dst = '\0'（会越界写 1 字节）

    return ret;
}
```

**`strcpy` 与 `strncpy` 的核心避坑点**：

1. **`strcpy` 不检查目标空间够不够**：只要 `src` 比 `dst` 长，就会直接写穿内存（缓冲区溢出）。只适合你**自己刚按 `strlen(src) + 1` 算好空间**的场景。
2. **`strncpy` 有两个经典坑**：
   - **坑一：被截断时不会自动补 `'\0'`！** 如果 `strlen(src) >= n`，拷贝完前 `n` 个字符就停了，`dst` 里根本没有结束符，后面 `printf("%s", dst)` 会乱码或崩溃。所以用 `strncpy` 后**必须手动兜底补 `'\0'`**；
   - **坑二：如果 `src` 很短而 `n` 很大，它会把剩余字节全部用 `'\0'` 填满**（比如把 `"hi"` 拷进 4096 字节数组会硬写 4094 个 `'\0'`）。
3. **现代 C 语言里更推荐的安全拷贝写法**：直接用 `snprintf(dst, sizeof(dst), "%s", src);`，既不会溢出，又保证**永远自动在末尾补 `'\0'`**。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void)
{
    const char *src = "Hello, NorthCedar!";
    char buf[8];

    // 1. strncpy 安全写法：最多拷 sizeof(buf) - 1 个，再强制封口
    strncpy(buf, src, sizeof(buf) - 1);
    buf[sizeof(buf) - 1] = '\0';   // 千万别忘这句！
    printf("strncpy:  %s\n", buf); // 输出: Hello, 

    // 2. snprintf 替代拷贝：更简洁，自动封口
    snprintf(buf, sizeof(buf), "%s", src);
    printf("snprintf: %s\n", buf); // 输出: Hello, 

    // 3. strdup：一行完成 malloc + strcpy（注意用完要 free）
    char *copy = strdup(src);
    if (copy != NULL) {
        printf("strdup:   %s\n", copy);
        free(copy);
    }
    return 0;
}
```

---

### strcat / strncat / snprintf（字符串拼接）

**1. `strcat`（直接追加）**

- `char *strcat(char *restrict dest, const char *restrict src);`
- 原理：先从头扫描找到 `dest` 原来的 `'\0'`，从那个位置开始把 `src` 的字符一个个拷过去（覆盖原来的 `'\0'`），最后补上新的 `'\0'`。
- 前提：`dest` 必须是**已经以 `'\0'` 结尾的可写空间**，且剩余空间必须装得下 `src` 连同新的 `'\0'`。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    const char *s1 = "Hello";
    const char *s2 = " World, this is dynamic memory!";

    // 1. 计算需要的总空间（+1 是给 '\0' 的）
    size_t total_len = strlen(s1) + strlen(s2) + 1;

    // 2. 动态申请空间
    char *dest = (char *)malloc(total_len * sizeof(char));

    // 3. 安全检查（非常重要！）
    if (dest == NULL) {
        printf("内存分配失败！\n");
        return 1;
    }

    // 4. 拼接
    strcpy(dest, s1); // 先把 s1 拷进去
    strcat(dest, s2); // 再把 s2 接上去

    printf("拼接结果: %s\n", dest);

    // 5. 释放内存（必须做！）
    free(dest);
    return 0;
}
```

**2. `strncat`（带长度上限的安全追加）**

- `char *strncat(char *restrict dest, const char *restrict src, size_t n);`
- 作用：最多从 `src` 取出 **`n` 个字符**追加到 `dest` 末尾，并且**无论是否截断，都会在最后自动再补一个 `'\0'`**（注意：这一点和 `strncpy` 恰好相反！）。
- ⚠️ **头号大坑：第三个参数 `n` 不是 `dest` 的总容量，而是“还能额外追加的字符上限（不含结尾 `'\0'`）”！**
  - 错误写法：`strncat(buf, src, sizeof(buf));` —— 如果 `buf` 里本来就有内容，这样还是会溢出！
  - **正确公式**：`strncat(buf, src, sizeof(buf) - strlen(buf) - 1);`（总容量 − 已有长度 − 给 `'\0'` 留的 1 字节）。

```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    char buf[16] = "Hello"; // 已占 5 字节（不含 '\0'），总容量 16

    // 每次追加前都按「剩余可用空间 - 1」算上限
    const char *part1 = ", ";
    const char *part2 = "NorthCedar-Blog!";

    strncat(buf, part1, sizeof(buf) - strlen(buf) - 1); // 拼完 "Hello, "（7 字节）
    strncat(buf, part2, sizeof(buf) - strlen(buf) - 1); // 最多还能再塞 16 - 7 - 1 = 8 个字符

    // 自动截断并在末尾补了 '\0'，绝对不会越界
    printf("strncat 结果: [%s]（长度 %zu）\n", buf, strlen(buf));
    // 输出: [Hello, NorthCed]（长度 15）
    return 0;
}
```

> 小提示：如果你要在一个循环里往同一个字符串末尾拼几千段，别反复 `strcat`/`strncat`（每次都要从头找一遍 `'\0'`，总复杂度会退化成 `O(n²)`），维护一个当前长度 `len` 配合 `snprintf(buf + len, sizeof(buf) - len, ...)` 会又快又安全。

**3. `snprintf`（最推荐的通用安全拼接）**

- 包含在 `<stdio.h>` 头文件里（和 `printf` 是一家）：
  - `int snprintf(char *str, size_t size, const char *format, ...);`
- 特点：
  1. 最多向 `str` 写入 `size - 1` 个字符，**只要 `size > 0` 就保证末尾一定有 `'\0'`**；
  2. **返回值是“如果空间足够，原本应该写入的字符总数（不含 `'\0'`）”**——所以只要返回值 `>= (int)size`，你就立刻知道**被截断了**，而且知道到底需要多大的内存；
  3. 不仅能拼字符串，还能顺带把整数、浮点数一起拼进去（比如 `snprintf(buf, sizeof(buf), "score=%d", 98)`）。

下面有两个动态分配示例：

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    const char *s1 = "Hello";
    const char *s2 = " World, dynamic!";

    // 1. 计算需要的精确大小 (+1 是给 '\0' 的)
    size_t total_size = strlen(s1) + strlen(s2) + 1;

    // 2. 动态分配内存
    char *dest = (char *)malloc(total_size * sizeof(char));
    if (dest == NULL) return 1;

    // 3. 用 snprintf 进行拼接，第二个参数传入我们计算好的 total_size
    snprintf(dest, total_size, "%s%s", s1, s2);

    printf("结果: %s\n", dest);

    // 4. 用完记得释放
    free(dest);
    return 0;
}
```

利用 `snprintf` 返回值“先试探、不够再精确扩容”的技巧：

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const char *s1 = "This is a very long string";
    const char *s2 = " that we want to concatenate dynamically.";

    // 1. 先申请一个很小的内存（试探）
    int initial_size = 10;
    char *dest = (char *)malloc((size_t)initial_size);
    if (dest == NULL) return 1;

    // 2. 尝试拼接。因为空间只有 10，它肯定会被截断
    // 但是！ret 会告诉我们：如果空间足够，本应该需要多少个字符（不含 '\0'）
    int ret = snprintf(dest, (size_t)initial_size, "%s%s", s1, s2);

    // 3. 发现空间不够，重新分配！（用临时指针 tmp 接 realloc，防止失败时丢掉原 dest 指针）
    if (ret >= initial_size) {
        printf("空间不够！需要 %d 个字节，正在扩容...\n", ret + 1);
        char *tmp = (char *)realloc(dest, (size_t)ret + 1);
        if (tmp == NULL) {
            free(dest);
            return 1;
        }
        dest = tmp;

        // 4. 再次拼接，这次绝对装得下
        snprintf(dest, (size_t)ret + 1, "%s%s", s1, s2);
    }

    printf("最终结果: %s\n", dest);

    free(dest);
    return 0;
}
```

---

### strchr / strrchr / strpbrk（查找字符）

在字符串中找字符的位置，**找到返回指向该字符的指针，找不到返回 `NULL`**（⚠️ 使用返回值前**一定要先判 `!= NULL`**，否则解引用或 `p + 1` 会直接段错误崩溃！）：

- `char *strchr(const char *s, int c);` —— 从**左**开始找字符 `c` 第一次出现的位置；
- `char *strrchr(const char *s, int c);` —— 从**右**开始找字符 `c` 最后一次出现的位置（很适合取文件后缀名，比如 `strrchr("photo.backup.png", '.')` 直接拿到 `".png"`）；
- `char *strpbrk(const char *s, const char *accept);` —— 在 `s` 里找**第一个出现在集合 `accept` 里的任意字符**（比如同时找 `,`、`;`、`=` 里的任意一个）。

> 小细节：`strchr` / `strrchr` 也可以查找 `'\0'`，此时会返回指向字符串结尾 `'\0'` 的指针。如果想知道找到的字符是**第几个下标**，直接用指针相减：`p - s` 即可。

如何找第二个字符呢：

```c
char s[] = "hello";
char *p = strchr(s, 'l');
if (p != NULL) {
    p = strchr(p + 1, 'l');     // 从第一个 l 后面开始找下一个 l
}
if (p != NULL) {
    printf("%s（下标 %td）\n", p, p - s);   // 输出: lo（下标 3）
}
```

把找到的字符及其后面的内容复制给另一个指针（记得加 `#include <stdlib.h>` 和 `#include <string.h>`）：

```c
char s[] = "hello";
char *p = strchr(s, 'l');
if (p != NULL) {
    char *t = (char *)malloc(strlen(p) + 1);
    if (t != NULL) {
        strcpy(t, p);
        printf("%s\n", t); // 输出: llo
        free(t);
    }
}
```

想要提取找到的字符**前面**的内容怎么办（临时放一个 `'\0'` 截断，拷完再还原）：

```c
char s[] = "hello";
char *p = strchr(s, 'l');
if (p != NULL) {
    char c = *p;
    *p = '\0';
    char *t = (char *)malloc(strlen(s) + 1);
    if (t != NULL) {
        strcpy(t, s);
        printf("%s\n", t); // 输出: he
        free(t);
    }
    *p = c; // 还原原字符串
}
```

顺便看看 `strrchr` 取后缀和 `strpbrk` 查找多个候选字符的用法：

```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    // 1. strrchr：从右找最后一个 '.'，提取文件后缀
    const char *file = "archive.tar.gz";
    const char *dot = strrchr(file, '.');
    if (dot != NULL) {
        printf("后缀名: %s\n", dot); // 输出: .gz
    }

    // 2. strpbrk：找第一个出现数字的位置
    const char *text = "order_id:2026-12-02";
    const char *digit = strpbrk(text, "0123456789");
    if (digit != NULL) {
        printf("数字起始: %s（下标 %td）\n", digit, digit - text); // 输出: 2026-12-02（下标 9）
    }
    return 0;
}
```

---

### strstr / strcasestr（查找子串）

- **函数声明**：
  - `char *strstr(const char *haystack, const char *needle);` —— 在主串 `haystack` 里找子串 `needle` 第一次出现的位置，返回首地址；找不到返回 `NULL`。
  - `char *strcasestr(const char *haystack, const char *needle);` —— 不区分大小写查找子串。
- **细节与平台注意**：
  - 如果 `needle` 是空字符串 `""`，`strstr` 会直接返回 `haystack` 本身；
  - `strcasestr` 是 **GNU / BSD 扩展**（不是标准 C）：Linux GCC 下通常要在 `#include <string.h>` 之前加 `#define _GNU_SOURCE`；Windows MSVC 下标准库里没有它，跨平台需求一般用 `tolower` 自己写个十几行的小函数。

实用例子：统计一个子串在文本里出现了多少次：

```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    const char *text = "ababa_aba_ba";
    const char *target = "aba";
    size_t target_len = strlen(target);

    int count = 0;
    const char *p = text;
    while ((p = strstr(p, target)) != NULL) {
        printf("在下标 %td 处找到 \"%s\"\n", p - text, target);
        count++;
        p += target_len; // 不重叠计数；如果想算重叠匹配（如 "ababa" 算 2 次），改成 p++ 即可
    }
    printf("共出现 %d 次\n", count);
    return 0;
}
```

---

### strtok / strtok_r（字符串分割）

类似 Python 里的 `s.split(",")`，按给定的一组分隔符把字符串拆成一段段“词元（token）”。

- **函数声明**：
  - `char *strtok(char *restrict str, const char *restrict delim);`
  - 线程安全 / 可嵌套版：Linux/macOS 用 `strtok_r(str, delim, &saveptr)`；Windows MSVC 用 `strtok_s(str, delim, &saveptr)`。
- **使用方式**：
  - **第一次**调用传要切的字符串 `str`；
  - **后续**每次调用第一个参数传 **`NULL`**，它会自动接着上次停下的地方继续切，直到返回 `NULL` 表示切完了；
  - `delim` 里写的是**分隔符集合**（不是完整分隔串），比如 `",; "` 表示逗号、分号、空格任意一个都算分隔符，且连续多个分隔符会被自动跳过。
- **⚠️ 两个必踩大坑**：
  1. **`strtok` 会原地破坏原字符串**（把遇到的分隔符直接替换成 `'\0'`）！所以**绝对不能传字符串字面量** `char *s = "a,b,c";`（会直接段错误崩溃），必须用可写数组 `char s[] = "a,b,c";`，如果需要保留原串就先复制一份再切；
  2. `strtok` 内部靠一个静态指针记住切到哪了，**不能在循环里嵌套调用另一个 `strtok`**，多线程同时用也会串台；需要嵌套或并发时改用 `strtok_r` / `strtok_s`。

```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    // 必须是可修改的字符数组 char s[]，不能是 char *s = "..."
    char line[] = "C, Python; Rust   Go";
    const char *delim = ",; ";

    char *tok = strtok(line, delim);
    int idx = 1;
    while (tok != NULL) {
        printf("第 %d 段: %s\n", idx++, tok);
        tok = strtok(NULL, delim); // 后续调用第一个参数必须传 NULL
    }
    // 注意：切完之后，原本的 line 里的逗号/分号/空格已经被改成了 '\0'
    return 0;
}
```

---

### 字符串与数字互转（atoi / strtol / strtod）

头文件：`#include <stdlib.h>`（配合 `#include <errno.h>` 检错）。写题或解析配置文件时非常常用：

- **快捷版（只适合确定输入一定合法的小脚本）**：
  - `int atoi(const char *s);` —— 字符串转 `int`（例如 `"42"` → `42`）
  - `long atol(const char *s);` —— 字符串转 `long`
  - `double atof(const char *s);` —— 字符串转 `double`（例如 `"3.14"` → `3.14`）
  - **缺点**：输入 `"abc"` 时 `atoi` 也返回 `0`，你分不清用户到底输了 `"0"` 还是输了非法字符；数值超出 `int` 范围时还是未定义行为。
- **正规版（推荐日常养成习惯）**：
  - `long strtol(const char *str, char **endptr, int base);`
    - `base` 指定进制：`10` 表示十进制，`16` 表示十六进制，传 `0` 会自动识别（`0x` 开头按 16 进制，`0` 开头按 8 进制，否则 10 进制）；
    - `endptr` 会指向“停止转换的第一个字符”，借此就能判断有没有非法尾巴；
    - 溢出时会把全局变量 `errno` 置为 `ERANGE`。
  - `double strtod(const char *str, char **endptr);` —— 字符串转 `double`。
- **数字转字符串**：不用找什么 `itoa`（它不是标准 C 函数），直接用 `snprintf(buf, sizeof(buf), "%d", n);` 或 `"%.2f"` 即可，全平台通用。

```c
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    const char *s1 = "2026";
    const char *s2 = "123abc";
    const char *hex = "0x1F";

    // 1. 解析合法十进制
    char *end = NULL;
    errno = 0;
    long v1 = strtol(s1, &end, 10);
    if (errno == 0 && end != s1 && *end == '\0') {
        printf("合法整数: %ld\n", v1); // 输出: 2026
    }

    // 2. 识别非法后缀
    long v2 = strtol(s2, &end, 10);
    printf("v2 = %ld，未解析后缀 = \"%s\"\n", v2, end); // 输出: v2 = 123，未解析后缀 = "abc"

    // 3. base 传 0 自动识别 0x 十六进制
    long v3 = strtol(hex, &end, 0);
    printf("hex = %ld\n", v3); // 输出: 31

    // 4. 数字转字符串：统一用 snprintf
    char buf[32];
    snprintf(buf, sizeof(buf), "score=%.1f", 98.5);
    printf("%s\n", buf);
    return 0;
}
```

---

### 内存块函数（memcpy / memmove / memset / memcmp）

这四个函数同样住在 `#include <string.h>` 里，和 `str*` 家族最大的区别是：**它们不管 `'\0'`，只按你指定的精确字节数操作原始内存**，所以既能处理字符串，也能处理 `int` 数组、结构体甚至含 `0x00` 的二进制数据。

| 函数 | 作用 | 核心注意 |
|---|---|---|
| `void *memcpy(void *restrict dst, const void *restrict src, size_t n)` | 拷贝 `n` 字节 | 速度最快，但 `dst` 和 `src` **绝不能重叠** |
| `void *memmove(void *dst, const void *src, size_t n)` | 拷贝 `n` 字节 | **允许内存重叠**（比如同一数组内整体右移） |
| `void *memset(void *s, int c, size_t n)` | 把连续 `n` 个字节都填成 `(unsigned char)c` | **按字节填充**！不要拿它给 `int` 数组初始化成 `1` |
| `int memcmp(const void *s1, const void *s2, size_t n)` | 逐字节比较前 `n` 字节 | 返回 `<0` / `0` / `>0`，不遇 `'\0'` 停止 |

```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    // 1. memcpy：把一个数组完整拷到另一个独立数组
    int a[5] = {10, 20, 30, 40, 50};
    int b[5];
    memcpy(b, a, sizeof(a)); // 注意第三个参数是总字节数 sizeof(a)，不是元素个数 5！

    // 2. memmove：同一块内存重叠移动（把 "abcdef" 的前 4 个字符右移 2 格 → "ababcd"）
    char s[] = "abcdef";
    memmove(s + 2, s, 4);
    printf("memmove: %s\n", s); // 输出: ababcd

    // 3. memset：清零最常用；演示为什么不能用它把 int 数组设成 1
    int zeros[4];
    memset(zeros, 0, sizeof(zeros)); // 每个字节都是 0x00 → 每个 int 都是 0（安全）

    int bad[2];
    memset(bad, 1, sizeof(bad));     // 每个字节都是 0x01 → 每个 int 变成 0x01010101 = 16843009！
    printf("memset(1) 踩坑值: %d\n", bad[0]);

    // 4. memcmp：比较两块内存是否完全一致
    printf("a 与 b 是否相同: %s\n", memcmp(a, b, sizeof(a)) == 0 ? "相同" : "不同");
    return 0;
}
```

---

### 字符串函数避坑速记

写 C 字符串代码时，遇到 bug 先按这 6 条过一遍，九成都能秒定位：

1. **永远记得给 `'\0'` 留 `+1` 字节**：`malloc(strlen(s) + 1)`、定长数组声明 `char buf[N + 1]`。
2. **比较相等用 `strcmp(a, b) == 0`，别用 `a == b`，也别用 `== 1`**。
3. **`strncpy` 截断后不自动补 `'\0'`，必须手动 `buf[sizeof(buf) - 1] = '\0'`**；能用 `snprintf` 时优先用 `snprintf`。
4. **`strncat` 的第三个参数是 `sizeof(dst) - strlen(dst) - 1`（剩余空间）**，不是 `sizeof(dst)`。
5. **`strchr` / `strrchr` / `strstr` / `strpbrk` 找不到都会返回 `NULL`**，后续拿指针去运算或打印前先判空。
6. **字符串字面量（`char *s = "abc"`）放在只读区，不能修改**；要交给 `strcpy` / `strcat` / `strtok` 改动时，一定用数组 `char s[] = "abc"` 或 `malloc` 出来的内存。
## 枚举

### 基础知识

- 枚举是一种用户定义的数据类型，它用关键字enum以如下语法来申明

  &#32;&#32;&#32;&#32;enum 枚举类型的名字 {名字0, ..., 名字n}；

- 枚举类型名字通常不真的使用，要用的是在大括号里面的名字，因为它们就是常量符号，它们的类型是int，值依次从0到n。如：

  &#32;&#32;&#32;&#32;enum colors { red, yellow, green };

- 就创建了三个常量，red的值是0， yellow的值是1， green的值是2

- 当需要一些可以排列起来的常量值时，定义枚举的意义就是给了这些常量值名字

```c
#include <stdio.h>

enum color { red, yellow, green};
 
void f(enum color c); 

int main(void) 
{
    enum color t = red;    // 枚举类型可以跟上enum作为类型
    scanf("%d", &t);    // 枚举量可以作为值
    f(t);
 
    return 0; 
} 
void f(enum color c) 
{
    printf("%d\n", c);     // 实际是以整数来做内部计算和外部输出的
}
```

- 声明枚举量的时候可以指定值

  &#32;&#32;&#32;&#32;enum COLOR { RED = 1, YELLOW, GREEN = 5};   // YELLOW往RED后面移一位，所以是2

```c
#include <stdio.h>

enum COLOR {RED = 1, YELLOW, GREEN = 5};
```

### 自动记数的枚举

需要遍历所有的枚举量或者需要建立一个用枚举量做下标的数组的时候可以用以下方法：

```c
#include <stdio.h>

enum COLOR {RED, YELLOW, GREEN, NumCOLORS};   // 最后一个正好可以用来统计前面一共有多少

int main(int argc, char const *argv[])
{
    int color = -1;
    char *ColorNames[NumCOLORS] = {
        "red", "yellow", "green", 
    };
    char *colorName = NULL;

    printf("请输入你喜欢的颜色的代码：");
    scanf("%d", &color);
    if ( color >= 0 && color < NumCOLORS ) {
        colorName = ColorNames[color];
    } else {
        colorName = "unknown";
    }
    printf("你喜欢的颜色是%s\n", colorName);

    return 0;
}
```

### 枚举只是int

```c
enum COLOR {RED = 1, YELLOW, GREEN = 5, NumCOLORS};

int main()
{
    enum COLOR color = 0;  // 这里不会报错，因为在c里面枚举只是int，这句话相当于int color = 0;  enum COLOR是你定义的数据类型，等于int
    // 但是像c++这样更加严格的语言这句话就会报错
}
```

- 枚举作为类型不好用，所以不建议用

- 枚举比宏（macro）好，因为枚举有int类型，宏没有类型

## 排序算法（一组数的排列）

前面已经学完了数组、函数、指针、`void *` 和 `malloc`，这里正好把“给一组数从小到大排序”的经典算法从**最基础**到**最高效、最常用**一次性串起来。

### 先看一张全局对比表

在看代码前，先建立一个直观感受：假设要排 **1 万个**数：
- `O(n²)` 的基础排序大约要做 **5000 万次**比较；
- `O(n log n)` 的高效排序只需要大约 **13 万次**比较，速度能差出几百倍。

（“稳定”的意思是：如果数组里有两个相同的数，排完后它们原本谁在前、谁在后不会被打乱。）

| 算法 | 平均时间 | 最坏时间 | 额外空间 | 稳定 | 一句话定位 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 冒泡排序 | `O(n²)` | `O(n²)` | `O(1)` | 稳定 | 最直观、入门最容易手写 |
| 选择排序 | `O(n²)` | `O(n²)` | `O(1)` | 不稳定 | 交换次数最少（最多 `n-1` 次） |
| 插入排序 | `O(n²)` | `O(n²)` | `O(1)` | 稳定 | 小数组和基本有序时极快，现代混合排序的收尾利器 |
| 快速排序 | `O(n log n)` | `O(n²)` | `O(log n)` | 不稳定 | 平均速度最快、原地排序、面试和算法题最常考 |
| 归并排序 | `O(n log n)` | `O(n log n)` | `O(n)` | 稳定 | 稳稳的 `O(n log n)` 且稳定，代价是要额外借一块内存 |
| 堆排序 | `O(n log n)` | `O(n log n)` | `O(1)` | 不稳定 | 最坏也保证 `O(n log n)`，而且完全不用额外内存 |
| `qsort()` | `O(n log n)` | 视实现而定 | 视实现而定 | 不保证 | C 标准库自带，日常写 C 项目**最普遍** |
| Introsort / Timsort | `O(n log n)` | `O(n log n)` | `O(log n)` / `O(n)` | 视算法 | 现代工业界**综合最高效**的混合排序（C++ / Python 底层） |

### 一、最基础的三种排序（入门必学）

#### 1. 冒泡排序（Bubble Sort）

- **思路**：每一轮从头到尾两两比较相邻的数，左边比右边大就交换。这样每一轮结束，最大的数就会像气泡一样“浮”到数组末尾。
- **优化**：加一个 `swapped` 标志；如果某一轮一次交换都没发生，说明数组已经完全有序，直接提前结束（对原本有序的数组只需要 `O(n)`）。

```c
#include <stdio.h>

void bubbleSort(int a[], int n)
{
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0; // 记录本轮有没有发生交换
        // 每跑完一轮，最后 i 个数就已经排好了，所以范围缩到 n - 1 - i
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break; // 一整轮都没交换，说明已经排好，直接收工
    }
}

int main(void)
{
    int a[] = {64, 25, 12, 22, 11};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    bubbleSort(a, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 11 12 22 25 64
    return 0;
}
```

#### 2. 选择排序（Selection Sort）

- **思路**：每一轮在“还没排好”的那一段里扫描一遍，找到**最小元素的下标**，然后只交换一次，把它放到当前最前面。
- **特点**：比冒泡少了很多无谓的交换，但就算数组本来就是有序的，它依然得老老实实把每轮都扫完。

```c
#include <stdio.h>

void selectionSort(int a[], int n)
{
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i; // 先假设当前位置就是最小的
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[minIdx]) {
                minIdx = j; // 更新最小值的下标
            }
        }
        if (minIdx != i) {
            int t = a[i];
            a[i] = a[minIdx];
            a[minIdx] = t;
        }
    }
}

int main(void)
{
    int a[] = {64, 25, 12, 22, 11};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    selectionSort(a, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 11 12 22 25 64
    return 0;
}
```

#### 3. 插入排序（Insertion Sort）

- **思路**：就像打扑克牌摸牌理牌——默认左手第一张已经排好，每摸到一张新牌 `key`，就从右往左把比它大的牌依次往后挪一格，再把 `key` 插进空出来的正确位置。
- **别小看它**：虽然数据量很大时它也是 `O(n²)`，但当数组很小（比如十几个数）或者**基本有序**时，插入排序因为代码极简、没有递归开销，反而比快速排序还快，所以 C++ 和 Python 底层都会用它来做最后收尾。

```c
#include <stdio.h>

void insertionSort(int a[], int n)
{
    for (int i = 1; i < n; i++) {
        int key = a[i]; // 摸到的新牌
        int j = i - 1;
        // 把前面比 key 大的元素统一往右挪一格
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key; // 插进空出来的位置
    }
}

int main(void)
{
    int a[] = {64, 25, 12, 22, 11};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    insertionSort(a, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 11 12 22 25 64
    return 0;
}
```

### 二、高效主流排序（进阶核心，`O(n log n)`）

数据一旦到几万、几十万个，上面的 `O(n²)` 就会明显卡顿，必须换用“分治”或“树结构”的 `O(n log n)` 排序。

第一次读下面这几个算法时，先不用急着背代码——**重点是先看懂每一步在干嘛，再对照代码里的逐行注释走一遍**。

#### 4. 快速排序（Quick Sort）

- **一句话理解**：选一个数当“**标杆**”（`pivot`），派两个巡查员 `i`（从左往右走）和 `j`（从右往左走）：
  - `i` 专门找“不该待在左边”的数（`>= pivot`），发现比标杆小的就直接跳过；
  - `j` 专门找“不该待在右边”的数（`<= pivot`），发现比标杆大的就直接跳过；
  - 两人各自停住后，把找到的两个数**互换**，再继续往中间走，直到两人擦肩而过。
  - 这一轮走完，**左半边全都 `<= 标杆`，右半边全都 `>= 标杆`**；接着把左半边和右半边分别交给函数自己（**递归**）重复同样的分法，拆到每段只剩 1 个数时，整排就自然有序了。
- **手推第一轮**（拿 `{38, 27, 43, 15, 9, 82, 10}` 演示，中间位置 `a[3] = 15` 当标杆）：
  1. 初始 `i = 0`（`38`），`j = 6`（`10`）：`38 >= 15`（`i` 停），`10 <= 15`（`j` 停）→ 互换得到 `{10, 27, 43, 15, 9, 82, 38}`，然后 `i = 1, j = 5`。
  2. `i` 停在 `1`（`27 >= 15`）；`j` 跳过 `82` 停在 `4`（`9 <= 15`）→ 互换得到 `{10, 9, 43, 15, 27, 82, 38}`，然后 `i = 2, j = 3`。
  3. `i` 停在 `2`（`43 >= 15`）；`j` 停在 `3`（`15 <= 15`）→ 互换得到 `{10, 9, 15, 43, 27, 82, 38}`，然后 `i = 3, j = 2`。
  4. 现在 `i > j`，第一轮结束！左边 `[0..2]` 是 `{10, 9, 15}`（全 `<= 15`），右边 `[3..6]` 是 `{43, 27, 82, 38}`（全 `>= 15`），各自递归再排就行。
- **地位**：平均实测速度最快、不需要额外大数组、对 CPU 缓存极度友好，是算法题和面试里**最常考的排序**。

```c
#include <stdio.h>

// 对数组 a 的闭区间 [left..right] 进行快速排序
void quickSort(int a[], int left, int right)
{
    // 递归出口：区间里只剩 1 个数或没有数，不用排了，直接返回（防止无限递归）
    if (left >= right) return;

    int i = left;  // 左巡查员，从最左边出发
    int j = right; // 右巡查员，从最右边出发
    // 选中间位置的数当“标杆”（写作 left + (right - left) / 2 是为了防止 left + right 溢出）
    // 选中间而不选最左端，可以避免“数组原本就有序”时性能退化成 O(n²)
    int pivot = a[left + (right - left) / 2];

    // 只要两个巡查员还没擦肩而过，就继续往中间靠拢
    while (i <= j) {
        while (a[i] < pivot) i++; // i 看到比标杆小的，放过，继续往右找
        while (a[j] > pivot) j--; // j 看到比标杆大的，放过，继续往左找

        // 到这里时，a[i] >= pivot 且 a[j] <= pivot，说明这两个数站错队了
        if (i <= j) {
            // 把站错队的两个数互换
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
            // 换完之后各自往前迈一步，继续检查后面的数
            i++;
            j--;
        }
    }

    // 循环结束后，j 已经跑到 i 的左边：
    // [left..j] 全是 <= pivot 的数，[i..right] 全是 >= pivot 的数
    // 如果左半段至少还有 2 个数，就递归排左半段
    if (left < j) quickSort(a, left, j);
    // 如果右半段至少还有 2 个数，就递归排右半段
    if (i < right) quickSort(a, i, right);
}

int main(void)
{
    int a[] = {38, 27, 43, 15, 9, 82, 10};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    // 排序整个数组：下标从 0 到 n - 1
    quickSort(a, 0, n - 1);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 9 10 15 27 38 43 82
    return 0;
}
```

#### 5. 归并排序（Merge Sort）

- **一句话理解**：**先对半拆到底，再两两按顺序合回来**。
  - **拆**：把数组一分为二、二分为四……直到每份只剩 1 个数（1 个数自己肯定是有序的）。
  - **合**：想象左右手各拿一叠**已经排好序**的扑克牌，两根手指 `i` 和 `j` 分别指着两叠最上面的牌——**哪张小，就把哪张抄到草稿纸 `tmp` 上，对应的手指往下移一格**；最后哪一叠还剩牌，直接全部抄过去，再把草稿纸抄回原数组 `a`。
- **拆合过程示意**（用前 4 个数 `{38, 27, 43, 3}` 看一眼就懂）：

```text
拆：  [38, 27, 43, 3]
        /         \
    [38, 27]    [43, 3]
     /    \      /   \
   [38]  [27]  [43]  [3]      ← 拆到只剩 1 个数，天然有序

合：  [27, 38]    [3, 43]     ← 两两合并成有序小段
        \         /
     [3, 27, 38, 43]          ← 最后合并成完整有序数组
```

- **特点**：**无论输入数据多极端，最坏也是稳稳的 `O(n log n)`，而且是稳定排序**；代价是需要用 `malloc` 提前借一块和原数组一样大的草稿纸 `tmp`（借一次全程复用，排完 `free` 归还，而不是每次递归都重新申请）。
- **小提示**：下面的辅助函数前面加了前面学过的 `static`，表示它们只是 `mergeSort` 内部干活的帮手，不暴露给外部文件。

```c
#include <stdio.h>
#include <stdlib.h>

// 合并函数：此时左半段 a[left..mid] 和右半段 a[mid+1..right] 各自已经有序，
// 任务是借助草稿纸 tmp，把这两段合成一段完整的有序区间，再抄回 a[left..right]
static void mergeRange(int a[], int tmp[], int left, int mid, int right)
{
    int i = left;    // 左半段当前看到的位置
    int j = mid + 1; // 右半段当前看到的位置
    int k = left;    // 草稿纸 tmp 当前要写入的位置

    // 只要左右两段都还没看完，就比较队头的两个数，谁小就先把谁抄进 tmp
    while (i <= mid && j <= right) {
        // 这里用 <= 而不是 <：遇到相等的数时优先拿左边的，保证原有前后顺序不变（稳定性）
        // tmp[k++] = a[i++] 等价于三步：tmp[k] = a[i]; k++; i++;
        if (a[i] <= a[j]) {
            tmp[k++] = a[i++];
        } else {
            tmp[k++] = a[j++];
        }
    }

    // 上面循环结束时，肯定有一段先看完了，把另一段剩下的数全部直接抄进 tmp
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= right) tmp[k++] = a[j++];

    // 最后把草稿纸 tmp 里排好序的这段，原封不动抄回原数组 a
    for (int idx = left; idx <= right; idx++) {
        a[idx] = tmp[idx];
    }
}

// 递归骨架：先把 [left..right] 对半拆开分别排好，再调用 mergeRange 合并
static void mergeSortRec(int a[], int tmp[], int left, int right)
{
    // 递归出口：区间只剩 1 个数，天然有序，不用再拆
    if (left >= right) return;

    int mid = left + (right - left) / 2;     // 找到中点下标
    mergeSortRec(a, tmp, left, mid);         // 1. 先把左半边排好
    mergeSortRec(a, tmp, mid + 1, right);    // 2. 再把右半边排好
    mergeRange(a, tmp, left, mid, right);    // 3. 把两个有序半边合并起来
}

// 给外部调用的入口函数：负责统一申请和释放临时草稿纸 tmp
void mergeSort(int a[], int n)
{
    if (n <= 1) return; // 0 个或 1 个数不用排

    // 一次性向堆区借一块能装 n 个 int 的草稿纸，全程复用，避免递归里反复申请内存
    int *tmp = (int *)malloc((size_t)n * sizeof(int));
    if (tmp == NULL) return; // 申请内存失败时的安全检查

    mergeSortRec(a, tmp, 0, n - 1);
    free(tmp); // 用完立刻归还内存，避免内存泄漏
}

int main(void)
{
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    mergeSort(a, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 3 9 10 27 38 43 82
    return 0;
}
```

#### 6. 堆排序（Heap Sort）

新手看堆排序最容易懵的一句话是“把数组看成一棵完全二叉树”——其实它**根本不需要写链表或树节点结构体**，只是用**下标公式**把一维数组脑补成一棵从上往下、从左往右编号的树：

```text
原始数组: {38, 27, 43, 3, 9, 82, 10}
下标对应:  [0] [1] [2] [3][4] [5] [6]

脑补成二叉树：                   建成“大顶堆”后（每个爸爸 >= 两个孩子）：
          [0]38                            [0]82   ← 全队最大值一定在树根！
         /     \                          /     \
      [1]27    [2]43                   [1]27    [2]43
      /   \    /   \                   /   \    /   \
    [3]3 [4]9 [5]82 [6]10            [3]3 [4]9 [5]38 [6]10
```

- **记住两条下标规律就懂一半了**：
  - 任意位置 `i` 的**左孩子**是 `2 * i + 1`，**右孩子**是 `2 * i + 2`（例如 `i = 0` 的孩子是 `[1]` 和 `[2]`；`i = 2` 的孩子是 `[5]` 和 `[6]`）。
  - 下标从 `n / 2` 到 `n - 1` 的元素都在最底层（没有孩子，叫“叶子”），所以最后一个“有孩子的爸爸”下标是 **`n / 2 - 1`**。
- **整个排序只分两大步**：
  1. **建大顶堆**：从最后一个爸爸 `n / 2 - 1` 倒着往前到树根 `0`，让每个爸爸执行一次**下沉（`siftDown`）**——如果爸爸比孩子小，就和**更大的那个孩子**换位置，一路沉到比两个孩子都大为止。全部调完后，`a[0]` 一定是全队最大值。
  2. **反复摘最大值放末尾**：把树根 `a[0]`（最大值）和当前最后一个元素 `a[end]` 互换——这样最大值就锁死在数组最右边了！然后把堆的有效长度缩小 1（不再动末尾已归位的数），只对新换到堆顶的 `a[0]` 做一次下沉，新的最大值又会浮到 `a[0]`。循环直到排完。
- **特点**：既有归并排序“最坏也不超过 `O(n log n)`”的安全下限，又不需要像归并那样额外 `malloc` 内存（原地 `O(1)` 空间），所以常被拿来给快速排序兜底。

```c
#include <stdio.h>

// “下沉”操作：假设节点 i 的左右子树都已经是大顶堆，只有节点 i 自己可能太小了，
// 把它一路往下换，直到它比自己的两个孩子都大（或沉到底部没有孩子为止）。
// 参数 n 表示当前还参与建堆的前 n 个元素（后面的元素已经排好锁定了，不再碰）
static void siftDown(int a[], int n, int i)
{
    while (1) {
        int largest = i;       // 先假设“爸爸自己”是三人里最大的
        int left = 2 * i + 1;  // 左孩子在数组中的下标
        int right = 2 * i + 2; // 右孩子在数组中的下标

        // 如果左孩子存在（没越界）且比当前最大值还大，就记录左孩子
        if (left < n && a[left] > a[largest]) largest = left;
        // 如果右孩子存在（没越界）且比当前最大值还大，就记录右孩子
        if (right < n && a[right] > a[largest]) largest = right;

        // 如果爸爸本来就是三人里最大的，说明已经坐稳了，不用再下沉，结束循环
        if (largest == i) break;

        // 否则把爸爸和“更大的那个孩子”互换位置
        int t = a[i];
        a[i] = a[largest];
        a[largest] = t;

        // 爸爸沉到了 largest 位置，继续检查它在新位置上有没有比新的孩子小
        i = largest;
    }
}

void heapSort(int a[], int n)
{
    // 第一步：建大顶堆
    // 下标 >= n/2 的都是底层叶子（没有孩子），从最后一个有孩子的爸爸 n/2 - 1 倒着调到树根 0
    for (int i = n / 2 - 1; i >= 0; i--) {
        siftDown(a, n, i);
    }

    // 第二步：每轮把堆顶最大值 a[0] 换到当前未排区域的末尾 a[end]
    for (int end = n - 1; end > 0; end--) {
        // 把当前最大值放到最终位置 a[end]
        int t = a[0];
        a[0] = a[end];
        a[end] = t;

        // 此时有效堆只剩前 end 个元素（a[end..n-1] 已经排好），
        // 只有刚换上来的堆顶 a[0] 破坏了堆规则，让它下沉一次就能选出下一个最大值
        siftDown(a, end, 0);
    }
}

int main(void)
{
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    int n = (int)(sizeof(a) / sizeof(a[0]));

    heapSort(a, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n"); // 输出: 3 9 10 27 38 43 82
    return 0;
}
```

### 三、实际开发里最普遍 & 现在最高效的是什么？

#### 7. 日常写 C 最普遍：直接调用标准库 `qsort()`

真正写项目时，基本不会每次都手写排序——C 标准库 `<stdlib.h>` 已经自带了通用排序函数 `qsort()`。只要你告诉它“怎么比大小”，**任何类型（`int`、`double`、字符串、结构体）都能直接排**。

新手第一次看 `qsort()` 的原型往往会被满屏的 `void *` 和函数指针吓到，拆开其实只有两件事：

- **函数原型**：`void qsort(void *base, size_t nmemb, size_t size, int (*compar)(const void *, const void *));`
  1. `base`：数组首地址（直接传数组名 `a`）；
  2. `nmemb`：数组里一共有多少个元素；
  3. `size`：**单个元素占几个字节**（比如 `sizeof(a[0])`，因为 `qsort` 是通用的，它必须知道每一格有多宽才能跳过一格找到下一个元素）；
  4. `compar`：你写好的**比较函数**名字——`qsort` 在内部需要比较两个元素谁排前面时，会自动回头调用你的函数（这叫**回调函数**）。
- **怎么读懂 `int x = *(const int *)a;` 这句“天书”？** 从右往左分三步看：
  1. `a` 的类型是 `const void *`（通用只读地址——`qsort` 不知道里面存的啥，不能直接 `*a` 取值）；
  2. `(const int *)a` 是在告诉编译器：“我知道这个地址里装的其实是一个只读 `int`”；
  3. 最左边的 `*` 对转好的指针解引用，把那个整数取出来存进 `x`。
- **比较函数返回值约定**：
  - 返回**负数**（如 `-1`）：`a` 应该排在 `b` 前面；
  - 返回 **`0`**：两者一样大；
  - 返回**正数**（如 `1`）：`a` 应该排在 `b` 后面。
- **重要避坑**：比较两个 `int` 时，**不要**图省事写 `return x - y;`——万一 `x` 是很大的正数、`y` 是很小的负数，`x - y` 会发生有符号整数溢出！写成 `return (x > y) - (x < y);` 最稳妥：
  - `x > y` 时算出 `1 - 0 = 1`；
  - `x == y` 时算出 `0 - 0 = 0`；
  - `x < y` 时算出 `0 - 1 = -1`。

```c
#include <stdio.h>
#include <stdlib.h>

// 升序比较函数（从小到大）：qsort 会把任意两个元素的地址传进 a 和 b
int cmpAsc(const void *a, const void *b)
{
    // 1. 先把通用的 const void * 强转回 const int *，再用 * 取出里面的整数
    int x = *(const int *)a;
    int y = *(const int *)b;

    // 2. 用比较表达式直接算出 -1 / 0 / 1，绝对不会整数溢出
    return (x > y) - (x < y);
}

// 降序比较函数（从大到小）：只要把 x 和 y 的位置对调，大小关系就反过来了
int cmpDesc(const void *a, const void *b)
{
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (y > x) - (y < x);
}

int main(void)
{
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    // 元素个数 = 整个数组的字节数 / 单个元素的字节数
    size_t n = sizeof(a) / sizeof(a[0]);

    // 四个参数依次是：数组首地址、元素个数、单个元素字节数、比较函数名（不加括号）
    qsort(a, n, sizeof(a[0]), cmpAsc);
    printf("升序: ");
    for (size_t i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n"); // 输出: 3 9 10 27 38 43 82

    // 换成 cmpDesc，同一套 qsort 立刻变成从大到小排
    qsort(a, n, sizeof(a[0]), cmpDesc);
    printf("降序: ");
    for (size_t i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n"); // 输出: 82 43 38 27 10 9 3

    return 0;
}
```

#### 8. 现代最高效的排序思路：混合排序与非比较排序

如果问“现在工业界最高效的排序算法是哪一个”，答案其实不是某一个单一算法，而是**把上面几个算法的优点拼在一起的“混合排序”**——你刚看懂的快排、归并、堆排、插入排序，一个都没白学，它们正是现代标准库里的核心积木：

- **Introsort（内省排序，C++ `std::sort` 底层）**：
  - 平时先用**快速排序**冲刺，拿下最快的平均速度；
  - 一边递归一边数层数：如果发现数据特别刁钻、递归太深、快排有退化成 `O(n²)` 的苗头，立刻自动切换成**堆排序**保底，保证最坏也是 `O(n log n)`；
  - 等数组被切小到十几个元素时，不再继续递归，直接交给**插入排序**收尾（小数组上插入排序几乎没有额外开销，比递归快得多）。
- **Timsort（Python `list.sort()` / `sorted()`、Java 对象排序底层）**：
  - 现实世界里的数据很少是完全随机的，往往“局部本来就是排好序的”（比如按时间追加的日志、合并两份榜单）；
  - Timsort 先把数据里原本有序的小段找出来，太短的段用**插入排序**补齐，再用**归并排序**把这些有序段高效合并——遇到几乎有序的数据时甚至能接近 `O(n)`，而且天然稳定。
- **拓展：能突破 `O(n log n)` 的非比较排序（计数排序为例）**：
  - 数学上已经证明：只要算法只靠“两两比大小”来决定先后，理论上最快不可能超过 `O(n log n)`；
  - 但如果你事先知道数据全是**范围不大的非负整数**（比如 0～100 的考试成绩），就可以完全不比大小，直接开一个桶数组 `count[]` 记下每个分数出现了几次，最后按分数从小到大倒出来——速度能做到线性的 `O(n + k)`（`k` 是数值范围）。前面“定义一个数组”里用 `count[x]++` 统计 0～9 出现次数，本质上就是计数排序的核心：

```c
#include <stdio.h>

// 计数排序：只适合“数值范围不大”的非负整数（这里假设分数都在 0..100 之间）
void countingSort(int a[], int n)
{
    int count[101] = {0}; // 准备 0~100 共 101 个桶，初始全部清零

    // 第一步：扫一遍原数组，数清楚每个分数出现了几次
    for (int i = 0; i < n; i++) {
        count[a[i]]++; // 看到分数 a[i]，就把对应编号的桶加 1
    }

    // 第二步：从 0 号桶到 100 号桶依次倒回原数组
    int k = 0; // 记录写回到原数组 a 的下标
    for (int score = 0; score <= 100; score++) {
        // score 这个分数出现了几次，就往原数组里填几次
        while (count[score] > 0) {
            a[k++] = score;
            count[score]--;
        }
    }
}

int main(void)
{
    int scores[] = {85, 60, 92, 60, 100, 73, 85};
    int n = (int)(sizeof(scores) / sizeof(scores[0]));

    countingSort(scores, n);

    for (int i = 0; i < n; i++) {
        printf("%d ", scores[i]);
    }
    printf("\n"); // 输出: 60 60 73 85 85 92 100
    return 0;
}
```