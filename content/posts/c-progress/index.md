---
title: c语言进阶
date: 2026-11-21
updated: 2026-12-28
summary: 之前的c语言入门都会了看这篇c语言进阶
tags: [教程, 个人, 备忘]
draft: false
cover: ./file_000000000d1481fda6641a9a2ed18b77.jpg
coverAlt: 我超喜欢这个白底红绿灯终端
---
## 结构

### 声明结构类型

```c
#include <stdio.h>

int main(int argc, char const **argv)
{
    struct date {
        int month;
        int day;
        int year;
    };   // 分号不能忘

    struct date today;

    today.month = 11;
    today.day = 21;
    today.year = 2026;

    printf("Today\' date is %i-%i-%i.\n", today.year, today.month, today.day);
    // %i是整数格式说明符，和%d基本相同。输出时都按十进制输出，两者可互换使用，输入时%i能自动识别进制

    return 0;
}
```

结构里面的类型可以不一样，可以装int,同时也可以装一个struct date\* (结构里面装struct date\* 会在链表里面讲)

### 在函数内/外

- 和本地变量一样，在函数内部声明的结构类型只能在函数内使用

- 所以通常在函数外部声明结构类型，这样就可以被多个函数所使用了

### 声明结构的形式

```c
struct point {

    int x;

    int y;

};

struct point p1, p2;
```

p1和p2都是point；里面都有x和y的值

```c
struct {
    int x;
    int y;
} p1,p2;
```

p1和p2都是一种无名结构，里面有x和y。（不太常用）

```c
struct point {
    int x;
    int y;
} p1,p2;
```

p1和p2都是point，里面有x和y的值

### 结构的初始化

- 直接用大括号一一按顺序赋值

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;struct date today = {11, 21, 2026};

- 具体指明哪个是谁的

  &#32;&#32;&#32;&#32;struct date thismonth = {.month = 11, .year = 2026};  // 和数组一样，没赋值的自动赋为0

### 结构成员

- 结构和数组有点像

- 数组用\[\]和下标访问其单元，结构用.运算符和名字访问其成员

### 结构运算

- 要访问整个结构，直接用结构变量的名字

- 对于整个结构，可以做赋值、取地址，也可以传递给函数参数

  &#32;&#32;&#32;&#32;p1 = (struct point){5, 10};  // 相当于p1.x = 5;   p1.y = 10;

  &#32;&#32;&#32;&#32;p1 = p2;  // 相当于p1.x = p2.x;  p1.y = p2.y;
```c
#include <stdio.h>

struct date {
    int month;
    int day;
    int year;
};

int main(int argc, char const **argv) {
    struct date today;

    today = (struct date){11,31,2026};

    struct date day;

    day = today;
    day.year = 2025;

    printf("Today's date is %i-%i-%i\n", today.year, today.month, today.day);
    printf("Day's date is %i-%i-%i\n", day.year, day.month, day.day);

    return 0;
}
```

### 结构指针

- 和数组不同，结构变量的名字并不是结构变量的地址，必须使用&运算符

- struct date \*pDate = &today;

### 结构作为函数参数

- 整个结构可以作为参数的值传入函数

- 这时候是在函数内新建一个结构变量，并复制调用者的结构的值

- 也可以返回一个结构，这与数组完全不同
```c
#include <stdio.h>
#include <stdbool.h>

struct date {
    int month;
    int day;
    int year;
};

bool isLeap(struct date d);
int numberOfDays(struct date d);

int main(int argc, char const **argv) {
    struct date today, tomorrow;

    printf("Enter today's date (mm dd yyyy): ");
    scanf("%i %i %i", &today.month, &today.day, &today.year);   // .的优先级高于&，所以等价于 &(today.month)

    if (today.day != numberOfDays(today)) {
        tomorrow.day = today.day + 1;
        tomorrow.month = today.month;
        tomorrow.year = today.year;
    } else if (today.month == 12) {
        tomorrow.day = 1;
        tomorrow.month = 1;
        tomorrow.year = today.year + 1;
    } else {
        tomorrow.day = 1;
        tomorrow.month = today.month + 1;
        tomorrow.year = today.year;
    }

    printf("Tomorrow's date is %i-%i-%i\n", tomorrow.month, tomorrow.day, tomorrow.year);

    return 0;
}

int numberOfDays(struct date d) {
    int days;
    
    const int daysPerMonth[12] = {31,28,31,30,31,30,31,31,30,31,30,31};

    if (d.month == 2 && isLeap(d))
        days = 29;
    else
        days = daysPerMonth[d.month - 1];

    return days;
}

bool isLeap(struct date d)
{
    bool leap = false;

    if ((d.year % 4 == 0 && d.year % 100 != 0) || d.year % 400 == 0)
        leap = true;

    return leap;
}
```
### 输入结构

- 没有直接的方式可以一次scanf一个结构

- 如果准备写一个函数来读入结构

```c
#include <stdio.h>

struct point {
    int x;
    int y;
};

void getStruct(struct point);
void output(struct point);

int main(int argc, char const **argv) {
    struct point y = {0,0};
    getStruct(y);
    output(y);

    return 0;
}

void getStruct(struct point p) {
    scanf("%d", &p.x);
    scanf("%d", &p.y);
    printf("%d %d\n", p.x, p.y);   // 这里会输出你输入的值
}

void output(struct point p) {
    printf("%d %d\n", p.x, p.y);   // 这里会输出0 0，因为p是局部变量，函数结束时会销毁
}
```

但是读入的结构如何送回来呢

- 记住c在函数调用时是传值的

  &#32;&#32;&#32;&#32;所以函数中的p与main中的y是不同的

  &#32;&#32;&#32;&#32;在函数读入了p的数值之后，还没有任何东西回到main，所以y还是{0,0}

### 解决方案

- 之前的方案，把一个结构传入函数，然后在函数中操作，但没有返回回去

  &#32;&#32;&#32;&#32;问题在于传入函数是外面那个结构的克隆体，而不是指针

  &#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;传入结构和传入数组是不同的

- 在这个输入函数中，可以创建一个临时的结构变量，然后把这个结构返回给调用者

```c
#include <stdio.h>

struct point {
    int x;
    int y;
};

struct point getStruct(void);   // 让这个函数不需要参数，返回是一个struct point
void output(struct point);

int main(int argc, char const **argv) {
    struct point y = {0,0};
    y = getStruct();
    output(y);

    return 0;
}

struct point getStruct(void) {
    struct point p;
    scanf("%d", &p.x);
    scanf("%d", &p.y);
    printf("%d %d\n", p.x, p.y);
    return p;
}

void output(struct point p) {
    printf("%d %d\n", p.x, p.y);
}
```

### 结构指针作为参数

先来看指向结构的指针怎么写

```c
    struct date {
        int month;
        int day;
        int year;
    } myday;

    struct date *p = &myday;

    // (*p).month = 12;
    p->month = 12;  // 这行和上一行是等价的
    printf("%d\n", p->month);   // 或者printf("%d\n", myday.month);
```

- 用->表示指针所指的结构变量中的成员，我们来重写一下上面的程序

```c
#include <stdio.h>

struct point {
    int x;
    int y;
};

struct point *getStruct(struct point*);
void output(struct point);
void print(const struct point *p);

int main(int argc, char const **argv) {
    struct point y = {0,0};
    getStruct(&y);  // 这里传入的是地址
    output(*getStruct(&y));   // 这是用*取出将函数传回的指针里面的内容
    // 甚至还可以这样：*getStruct(&y) = (struct point){1,2};
    print(getStruct(&y));

    return 0;
}

struct point *getStruct(struct point *p) {
    scanf("%d", &p->x);
    scanf("%d", &p->y);
    printf("%d %d\n", p->x, p->y);
    return p;
}

void output(struct point p) {
    printf("%d %d\n", p.x, p.y);
}

void print(const struct point *p){
    printf("%d %d", p->x, p->y);
}
```

### 结构数组

语法：

struct date dates\[100\];

struct date dates\[\] = {

&#32;&#32;&#32;&#32;{4,5,2026}, {3,4,2026}};

```c
#include <stdio.h>

struct time {
    int hour;
    int minutes;
    int seconds;
};

struct time timeUpdate(struct time now);

int main(void) 
{
    struct time testTimes[5] = {
        {11, 59, 59}, {12, 0, 0}, {1, 20, 30}, {23, 59, 59}, {12, 1, 1}
    };
    int i;

    for (i = 0; i < 5; i++) {
        printf("Time is %.2i:%.2i:%.2i", 
            testTimes[i].hour, testTimes[i].minutes, testTimes[i].seconds);

        testTimes[i] = timeUpdate(testTimes[i]);

        printf("...one second later it is %.2i:%.2i:%.2i\n", 
            testTimes[i].hour, testTimes[i].minutes, testTimes[i].seconds);
    }
    return 0;
}

struct time timeUpdate(struct time now) 
{
    now.seconds++;
    if (now.seconds == 60) {
        now.seconds = 0;
        now.minutes++;

        if (now.minutes == 60) {
            now.minutes = 0;
            now.hour++;

            if (now.hour == 24) {
                now.hour = 0;
            }
        }
    }
    return now;
}
```

### 结构中的结构

struct dateAndTime {

&#32;&#32;&#32;&#32;struct date sdate;

&#32;&#32;&#32;&#32;struct time stime;

};

- 嵌套的结构

```c
struct point {

    int x;

    int y;

};

struct rectangle {

    struct point pt1;

    struct point pt2;

};
```

如果有变量：struct rectangle r;

就可以有：r.pt1.x、r.pt1.y、r.pt2.x 和 r.pt2.y

如果有变量定义：struct rectangle r, \*rp;

&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;&#32;rp = &r;

那么这四种形式是等价的：r.pt1.x 、rp->pt1.x 、(r.pt1).x 、(rp->pt1).x

但是没有rp->pt1->x ，因为pt1不是指针

### 结构中的结构的数组

```c
#include <stdio.h>

struct point {
    int x;
    int y;
};

struct rectangle {
    struct point p1;
    struct point p2;
};

void printRect(struct rectangle r)
{
    printf("<%d, %d> to <%d, %d>\n", r.p1.x, r.p1.y, r.p2.x, r.p2.y);
}

int main(int argc, char const *argv[])
{
    int i;
    struct rectangle rects[] = {{{1, 2}, {3, 4}}, {{5, 6}, {7, 8}}}; // 2 rectangles
    for(i=0; i<2; i++) printRect(rects[i]);
    
    return 0;
}
```

## 联合

### 自定义数据类型

- typedef用来声明一个已有的数据类型的新名字

  &#32;&#32;&#32;&#32;比如：typedef int Length;   //&#32;**最后一个单词之前**是原来的类型，**最后一个单词**是新名字

  &#32;&#32;&#32;&#32;使得*Length*成为*int*类型的别名

- 这样，Length这个名字就可以代替int出现在变量定义和函数申明的地方了：

  &#32;&#32;&#32;&#32;Length a, b, len;     Length numbers\[10\];

```c
typedef struct ADate {
    int month;
    int day;
    int year;
} Date;    // Date是简化之后的名字，代替struct ADate

Date d = {11, 24, 2026};    // 等于struct ADate d = {11, 24, 2026};

// 但如果是以下写法
typedef struct{
    int month;
    int day;
    int year;
} Date;        // 这种写法是说有个无名结构新叫做Date，这个结构叫什么不重要了

// char *Strings[10];    // 这是声明了一个*变量*，名字叫Strings，由十个字符指针组成的数组
typedef char *Strings[10];   // 此时，Strings不再是变量名了，变成了一个全新类型的名字。
//这个全新类型是“包含10个char*的数组”，Strings和int,float一样是类型了
Strings my_names;
my_names[0] = "北杉";
my_names[1] = "张三";

typedef struct node{
    int date;
    struct node *next;    // 链表里面会讲
} aNode;      // aNode就是struct node的新名字
```

### 联合

- 联合和结构比较像，但结构是每一个成员有单独的内存空间，联合是所有成员共享同一块物理内存；

- 在这块公用内存里，任何时候只能存一个成员的值，存了一个就会把另外几个覆盖掉。

- 联合体所占的字节数取决于里面最大的那个成员的大小

  &#32;&#32;&#32;&#32;sizeof(union ...) = sizeof(每个成员) 的最大值

```c
#include <stdio.h>

typedef union {
    int i;
    char ch[sizeof(int)];
} CHI;

int main(int argc, char const *argv[])
{
    // 看看整数在内存里到底怎么存的
    CHI chi;
    int i;
    chi.i = 1234;   // 转换成16进制是0x000004D2
    
    // 遍历 int 所占的每一个字节（通常是 4 个字节）
    for ( i=0; i<sizeof(int); i++ ) {
        // 以十六进制形式打印每一个字节的内容
        printf("%02hhX", chi.ch[i]);     // X:以大写十六进制输出，02:至少输出2位数，不够前面补0(比如D会变成0D)，hh:告诉printf后面的参数是char类型的长度
        // %02hhX在后面文件里会讲
    }
    printf("\n");
    
    return 0;
}
```

上面那个程序输出的结果大概率是“D2040000”，为什么不是000004D2

&#32;注：1个十六进制数字4比特，1字节8比特，所以一个格子（字节）装两个十六进制数字，变成00 00 04 D2，是一个int所占的4字节

如果是小端模式（大多数Intel/AMD电脑，为了计算机计算方便，计算机都从低位开始算）都是低位字节存在前面（D2040000）

大端模式（一般网络路由器、服务器用，为了人类看着方便）就是低阶在后（000004D2）



那么联合到底有什么用呢

- 极致省内存，嵌入式开发常用，如果两个成员不需要同时出现就可以用

- 检测电脑是大端还是小端

- 结构体的变体

  &#32;&#32;&#32;&#32;有时候一个数据可能是 int，也可能是 double。我们可以在 union 里同时放这两个。再用一个额外的变量（比如 int type）来标记当前到底存的是哪一个。

```c
#include <stdio.h>

// 1. 定义标签：用来标记当前到底存的是什么类型
enum DataType {
    TYPE_INT,
    TYPE_DOUBLE
};

// 2. 定义联合体：用来共享内存，只存数据本身
union DataValue {
    int i;
    double d;
};

// 3. 定义结构体：把“标签”和“数据”打包在一起
struct Variant {
    enum DataType type;   // 标签
    union DataValue data; // 数据（可能是 int 也可能是 double）
};


int main() {
    // 声明一个变体变量
    struct Variant v1;

    // ==========================================
    // 场景 A：我当前想存一个整数
    // ==========================================
    v1.type = TYPE_INT;   // 贴上标签：这是 int
    v1.data.i = 42;       // 存数据

    // 怎么读取？必须先看标签！
    if (v1.type == TYPE_INT) {
        printf("当前存的是整数: %d\n", v1.data.i);
    } else if (v1.type == TYPE_DOUBLE) {
        printf("当前存的是小数: %f\n", v1.data.d);
    }

    // ==========================================
    // 场景 B：我想把它改成存一个小数
    // ==========================================
    v1.type = TYPE_DOUBLE; // 撕掉旧标签，贴上新标签
    v1.data.d = 3.14159;   // 存新的数据（这会覆盖掉刚才的 42）

    if (v1.type == TYPE_INT) {
        printf("当前存的是整数: %d\n", v1.data.i);
    } else if (v1.type == TYPE_DOUBLE) {
        printf("当前存的是小数: %f\n", v1.data.d);
    }

    return 0;
}
```

上面这个程序比设两个普通变量省内存

## 可变数组

那我们想要自己写一个可变数组需要写哪些函数呢

- Array array_create(int init_size);    // 用来创建一个数组

- void array_free(Array \*a);    // 用来回收这个数组的空间

- int array_size(const Array \*a);    // 告诉我们现在这个数组里有多少个单元可以用

- int \*array_at(Array \*a, int index);    // 访问数组里的某个单元

- void array_inflate(Array \*a, int more_size);   // 让这个数组长大

### 如何实现

```h
// 头文件写法 通常保存为array.h
#ifndef _ARRAY_H_   // 意思是“如果没定义过”
#define _ARRAY_H_   // 定义

typedef struct {
    int *array;
    int size;
} Array;

Array array_create(int init_size);
void array_free(Array *a);
int array_size(const Array *a);
int *array_at(Array *a, int index);
void array_inflate(Array *a, int more_size);

#endif    // 和一、二两行合起来叫“头文件卫士（Include Guards）”
```

注：为什么 C 语言要自己写头文件（.h）

- 为了跨文件共享代码，实现“接口（声明）与实现分离”

- 防止编译报错：C 语言单文件编译，如果 `main.c` 要调用 `array.c` 里的函数，编译器必须先认识它

- 避免重复抄写：把结构体定义和函数声明（只有分号，没大括号）统一放进 `.h` 里。谁想用，直接 `#include "array.h"` 即可

- 隐藏细节：`.h` 只有“长什么样”，具体的“怎么干活”写在对外的 `.c` 文件里

- 比喻：`.h` 是**菜单**（告诉别人有啥功能），`.c` 是**后厨**（真正炒菜的地方）。顾客（其他文件）看菜单点菜就行，不需要进后厨

```c
#include "array.h"    // 双引号是给你自己写的头文件用的
#include <stdlib.h>   // 尖括号是给系统自带的标准库用的
#include <stdio.h>
#include <string.h>
#define BLOCK_SIZE 20
// 因为用到了memcpy所以要加#include <string.h>，用到谁，才写谁的头文件

// typedef struct {
//     int *array;
//     int size;
// } Array;

Array array_create(int init_size)
{
    Array a;
    a.size = init_size;
    a.array = (int*)malloc(sizeof(int) * a.size);
    return a;
}
void array_free(Array *a)
{
    free(a->array);
    a->array = NULL;   // 防止调用两次array_free而出错，在c语言入门中讲过，free(0)和free(NULL)是无害的，不执行
    a->size = 0;
}

// 封装，把a->size保护起来了
int array_size(const Array *a)
{
    return a->size;
}

int *array_at(Array *a, int index)   //  为什么返回指针而不是int呢，下面会说
{
    if(index >= a->size) {
        array_inflate(a, (index/BLOCK_SIZE+1)*BLOCK_SIZE-a->size);
    }
    return &(a->array[index]);
}

/*
int array_get(const Array *a, int index)
{
    return a->array[index];
}

void array_set(Array *a, int index, int value)
{
    a->array[index] = value;
}
*/

void array_inflate(Array *a, int more_size)
{
    int *p = (int*)malloc(sizeof(int) * (a->size + more_size));
    // int i;
    // for (i = 0; i < a->size; i++) {
    //     p[i] = a->array[i];
    // }
    memcpy(p, a->array, a->size * sizeof(int)); // 这行用来代替上面的for循环，这个函数后面会讲
    free(a->array);
    a->array = p;   // 让这个指针指向p
    a->size += more_size;
}

int main(int argc, char const **argv)
{
    Array a = array_create(100);
    printf("%d\n", array_size(&a));
    // 为什么不直接printf("%d\n", a.size);呢，因为之后程序随着版本改进，可能a.size不能直接给，而这个函数把内部细节保护起来了，不知道函数里面怎么实现的

    *array_at(&a, 0) = 10;   // 因为返回的是指针所以我们可以让他直接做左值进行赋值
    printf("%d\n", *array_at(&a, 0));   // 因为是指针所以还要*
    // 如果不习惯这两句的写法可以看上面get和set函数

    int number = 0, cnt = 0;
    while (number != -1) {
        scanf("%d", &number);
        if(number != -1)
            *array_at(&a, cnt++) = number;
    }
    array_free(&a); 

    return 0;
}
```

### memcpy 函数

memcpy 的作用是直接在内存层面进行数据的批量拷贝，它的运行速度通常比 for 循环一个一个赋值要快得多。

它的标准定义如下：

void \*memcpy(void \*dest, const void \*src, size_t n);

- dest（目标地址）：数据要拷贝到哪里去。在上面代码中，新申请的内存地址是 p，所以填 p。

- src（源地址）：数据从哪里来。在上面代码中，旧数据存放在 a->array，所以填 a->array。

- n（字节数）：这是最容易出错的地方。它要求填入的是一共要拷贝多少个字节（Byte），而不是多少个元素。

  &#32;&#32;&#32;&#32;所以总字节数必须是：a->size \* sizeof(int)

memcpy 的思维是：“从旧地址开始，直接截取 N 个字节长度的数据，原封不动地贴到新地址去”。

## 链表

之前写的可变数组都是申请一块新的内存，复制过去，再把原来的内存释放掉，可总有不能再申请新内存的时候且全部复制在数据量大的时候会很慢

那有没有一种方法可以把旧的内存和一块新的内存“链”起来，不用复制

有的兄弟，有的，这种方法就是链表

链表中的每一块内存就是节点，每一个节点中分为**数据**和**指向下一个节点的指针**

```c
// 这里是node.h
#ifndef _NODE_H_
#define _NODE_H_

typedef struct _node {
    int value;
    struct _node *next;
} Node;     // 我们用这个结构体去记录每个单元所记录的数据（value）和下一个节点的指针（*next）

#endif
```

```c
// 这里是linked-list.c
#include "node.h"
#include <stdio.h>
#include <stdlib.h>

// typedef struct _node {
//     int value;
//     struct _node *next;
// } Node;

int main(int argc, char *argv[]) 
{
    Node *head = NULL;
    int number;
    do {
        scanf("%d", &number);
        if (number != -1) {
            // add to linked-list
            Node *p = (Node *)malloc(sizeof(Node));
            p->value = number;    // 会把输入的数存进当前p这个结构里
            p->next = NULL;
            // find the last
            Node *last = head;
            if ( last ) {    // 如果last还有值，不为NULL
                while (last->next != NULL) {
                    last = last->next;
                }
                // attach to the last
                last->next = p;
            } else {
                head = p;
            }
        }
    } while ( number != -1);

    return 0;
}
```

我们可以把添加列表那一段改成一个函数方便调用

```c
#include "node.h"
#include <stdio.h>
#include <stdlib.h>

// typedef struct _node {
//     int value;
//     struct _node *next;
// } Node;

void add(Node **pHead, int number);

int main(int argc, char *argv[]) 
{
    Node *head = NULL;
    int number;
    do {
        scanf("%d", &number);
        if (number != -1) {
           add(&head, number);
        }
    } while ( number != -1);

    return 0;
}

void add(Node **pHead, int number)  // 因为我们要在函数里面修改*pHead这个指针，所以需要一个指向这个指针的指针，让可以修改外面的变量
{
    // add to linked-list
    Node *p = (Node *)malloc(sizeof(Node));
    p->value = number;
    p->next = NULL;
    // find the last
    Node *last = *pHead;
    if ( last ) {
        while (last->next != NULL) {
            last = last->next;
        }
        // attach to the last
        last->next = p;
    } else {
        *pHead = p;
    }
}
```

我们还可以定义一个结构来存链表的头和尾，这样就不用从头找到尾找最后一个节点了

下面加了一些列表常用的写法：遍历让他输出出来，查找有无输入的数，将输入的数所在的节点删除，把整个链表free掉

```c
#include "node.h"
#include <stdio.h>
#include <stdlib.h>

// typedef struct _node {
//     int value;
//     struct _node *next;
// } Node;

typedef struct _list {
    Node *head;
    Node *tail; // 新增的尾指针（永远指向最后一个节点）
} List;

void add(List *pList, int number);
void print(List *pList);

int main(int argc, char *argv[]) 
{
    List list;
    int number;
    list.head = NULL;
    list.tail = NULL;
    do {
        scanf("%d", &number);
        if (number != -1) {
           add(&list, number);
        }
    } while ( number != -1);
    print(&list);   // 定义一个遍历输出的函数
    scanf("%d", &number);

    // 下面的部分是检测链表中存的值是否存在输入的值
    Node *p;
    int isFound = 0;
    for(p = list.head; p; p = p->next) {
        if(p->value == number) {
            printf("找到了\n");
            isFound = 1;
            break;
        }
    }
    if(!isFound) {
        printf("没找到\n");
    }

    // 下面是如果存在输入的值如何把那个节点删除
    Node *q;
    for(q = NULL, p = list.head; p; q = p, p = p->next) {
        if(p->value == number) {
            if(q) {  // 当p是head的时候q是NULL
                q->next = p->next;
            } else {
                list.head = p->next;
            }
            free(p);
            break;
        }
    }

    // 下面是整个程序结束如何把链表都free掉
    for(p = list.head; p; p = q) {
        q = p->next;
        free(p);
    }

    return 0;
}

void add(List *pList, int number)
{
    Node *p = (Node *)malloc(sizeof(Node));
    p->value = number;
    p->next = NULL;
    // 直接找尾巴，无需while循环
    if (pList->tail != NULL) {
        pList->tail->next = p;   // 把尾勾挂到最后一节车厢
        pList->tail = p;   // 更新指示牌（tail）
    } else {
        pList->head = p;
        pList->tail = p;
    }
}

void print(List *pList)
{
    Node *p;
    for (p = pList->head; p; p = p->next) {
        printf("%d\t", p->value);
    }
    printf("\n");
}
```

## 全局变量

### 定义

- 定义在函数外面的变量是全局变量

- 全局变量具有全局的生存期和作用域

  - 它们与任何函数都无关

  - 在任何函数内部都可以使用它们

```c
#include <stdio.h>

int f(void);

int gAll = 12;

int main(int argc, char const *argv[])
{
    printf("in %s gAll=%d\n", __func__, gAll);  // __func__是显示当前函数的名字
    f();
    printf("agn in %s gALL=%d\n", __func__, gAll);

    return 0;
}   // 最后的结果是12，12，14，14，代表在所有函数中都可以使用它们

int f(void)
{
    printf("in %s gAll=%d\n", __func__, gAll);
    gAll += 2;
    printf("agn in %s gAll=%d\n", __func__, gAll);

    return gAll;
}
```

### 全局变量初始化

- 没有做初始化的全局变量会得到0值

  - 指针会得到NULL值

- 只能用编译时刻已知的值来初始化全局变量，不能以变量来给全局变量赋值

  - 比如int gAll = 12;  int g2 = gAll; 这样是不行的，因为gAll是一个变量

  - 但如果const int gAll  = 12;  int g2 = gAll; 是可以的，但非常不建议用一个全局变量给另一个全局变量进行赋值，别这么做

- 他们的初始化发生在main函数之前

### 被隐藏的全局变量

- 如果函数内部存在与全局变量同名的变量，则全局变量会被隐藏

  - 比如已经有一个全局变量gAll = 12; 但在f函数里面又定义了一个gAll = 2; 这时gAll在f函数里面的值就是2，但回到main函数中，gAll的值还是12

  - 我们之前提过，{}大括号内部也是一块“小空间”，比如在f里面写一个{ gAll = 1; }，这时gAll在这个大括号里面就是1，但出了大括号在f里面依然是2

### 静态本地变量

- 在本地变量定义时加上static修饰符就成为静态本地变量

- 当函数离开的时候，静态本地变量会继续存在并保持其值

- 静态变量的初始化只会在第一次进入这个函数时做，以后进人函数时会保持上次离开时的值

我们来做一个小实验

```c
#include <stdio.h>

int f(void);

int gAll = 12;

int main(int argc, char const *argv[])
{
    f();

    return 0;
}

int f(void)
{
    int k = 0;
    static int all = 1; // 静态本地变量实际上是特殊的全局变量
    printf("&gAll=%p\n", &gAll);   // 看看全局变量、静态本地变量和普通变量的地址有什么区别
    printf("&all =%p\n", &all);
    printf("&k   =%p\n", &k);
    printf("in %s all=%d\n", __func__, all);
    all += 2;
    printf("agn in %s all=%d\n", __func__, all);

    return all;
}
```

输出结果我们会看到gAll和all地址只差了4，也就是紧挨在一起的

所以静态本地变量实际上就是全局变量，他有全局的生存期，但是**作用域还是只在当前函数里面**

全局变量是全局作用域、全局生存期；本地变量是本地作用域、本地生存期

### 其他存储类关键字：extern、register 与 auto

上面用 `&gAll`、`&all`、`&k` 测出 `static` 本地变量和全局变量紧挨在静态数据区，而普通本地变量 `k` 落在栈区。除了 `static`，C 语言还有 `extern`、`register`、`auto` 三个存储类说明符，刚好从**多文件链接**和**内存/寄存器位置**两个角度把这块拼完整。

#### `extern`：多文件共享全局变量的标准姿势

后面「大程序结构 → 编译单元」会讲到：编译器每次只单独编译一个 `.c` 文件。想让多个 `.c` 文件共用同一个全局变量（比如 `gAll`），必须严格区分**定义**和**声明**：

- **定义（只能有一次）**：在某一个 `.c` 文件里真正分配内存，比如 `int gAll = 12;`
- **声明（可以有很多次）**：在对应的 `.h` 头文件或其他 `.c` 文件里写 `extern int gAll;`（**绝对不加 `= 12`**），只告诉编译器「这个符号在别的编译单元里定义好了，链接时再去找它」

```c
// global.h（菜单：只放 extern 声明，切勿在这里写 int gAll = 12;）
#ifndef _GLOBAL_H_
#define _GLOBAL_H_

extern int gAll;   // 声明：告诉所有包含本头文件的 .c，项目里有一个叫 gAll 的全局变量
void bump(void);   // 函数声明默认就带有 extern，可省略不写

#endif
```

```c
// global.c（后厨：唯一一次定义，真正分配内存）
#include "global.h"

int gAll = 12;

void bump(void) {
    gAll += 2;
}
```

```c
// main.c（直接包含头文件即可读写同一个 gAll）
#include <stdio.h>
#include "global.h"

int main(void) {
    bump();
    printf("gAll = %d\n", gAll); // 输出: 14
    return 0;
}
```

- **常见踩坑**：如果直接把 `int gAll = 12;` 写进 `.h` 里，一旦 `main.c` 和 `global.c` 都 `#include` 了它，两个 `.o` 目标文件里都会各生成一份 `gAll`，链接器立刻报 `multiple definition of 'gAll'`
- **和 `static` 对照（链接属性）**：不加 `static` 的全局变量/函数默认是**外部链接（external linkage）**，其他编译单元可用 `extern` 接入；加上 `static` 就变成**内部链接（internal linkage）**，锁死在当前编译单元里，外部 `extern` 也连不上

#### `register`：寄存器变量与为什么不能取地址

上面我们顺手写了 `printf("&k = %p\n", &k);` 去打印普通本地变量的地址；但如果把变量声明为 `register int k = 0;`，意思就是**建议编译器优先把 `k` 塞进 CPU 寄存器而不是栈内存里**，以此减少读写内存的开销：

- **禁止取地址**：因为寄存器不属于内存空间，C 语言标准直接规定**不能对 `register` 变量使用 `&` 运算符**（哪怕编译器最终没把它放进寄存器，`&k` 同样会编译报错）
- **仅限局部与形参**：只能修饰代码块里的本地变量或函数参数，不能修饰全局变量，也不能和 `static` 同时出现
- **工程现状**：现代编译器（GCC / Clang / MSVC）在开启 `-O2` 等优化后，寄存器分配算法远比人眼精准，会把热循环里的普通变量自动放进寄存器，甚至可能直接忽略手写的 `register`。现在基本不用刻意去写，看懂老代码、嵌入式底层代码以及应付笔试题即可

#### `auto`：顺带提一嘴

- 写在函数/块内的普通局部变量默认就是 `auto` 存储类（栈上自动分配、离开作用域自动销毁），比如上面实验里的 `int k = 0;` 完整写出来其实就是 `auto int k = 0;`
- 平时完全省略不写；注意区分：**C99/C11 里的 `auto` 只表示自动局部变量**，不像 C++11（以及最新 C23 标准）那样用来做自动类型推导，写标准 C 时别串台

### 返回指针的函数

- 返回本地变量的地址是危险的

- 返回全局变量或静态本地变量的地址是安全的

- 返回在函数内malloc的内存是安全的，但容易造成问题

- 最好的做法是返回传入的指针

```c
#include <stdio.h>

int *f(void);
// void g(void);

int main(int argc, char const **argv)
{
    int *p = f();
    printf("*p=%d\n", *p);
    // g();
    printf("*p=%d\n", *p);    // 会看到两次的结果并不一样

    return 0;
}

int *f(void)
{
    int i = 12;
    int *p = &i;
    /* gcc 16 会把 return &i 改成 return NULL。
       这句空汇编让真实地址留在 p 里，演示才能继续。 */
    __asm__ __volatile__("" : "+r"(p)); // 空汇编，不让 gcc 把 p 改成 NULL，才能返回 &i
    return p;
}

// void g(void)
// {
//     int k = 24;
//     printf("k=%d\n", k);
// }
```

### Tips

- 不要使用全局变量来在函数间传递参数和结果

- 尽量避免使用全局变量

- \*使用全局变量和静态本地变量的函数是线程不安全的，尽量避免使用

## 编译预处理和宏

### 编译预处理指令

- #开头的是编译预处理指令

- 它们不是c语言的成分，但是c语言程序离不开它们

  - **结尾不要带分号！！！！！**

- #define用来定义一个宏

### #define

- #define \<名字> \<值>

- 结尾没有分号，因为不是C的语句

- 名字必须是一个单词，值可以是各种东西

- 在C语言的编译器开始编译之前，编译预处理程序（cpp）会把程序中的名字换成值

  - 完全的文本替换，换成printf("hello, world")也行

- gcc --save-temps   用于保留编译过程中产生的“临时中间文件”，不自动删掉，可以用来看编译过程中宏是怎么替换的、调试程序

这样定义出来的东西我们叫做C语言的宏

### 宏

- 如果一个宏的值中有其他的宏的名字，也是会被替换的

- 如果一个宏的值超过一行，最后一行之前的行末需要加\\

- 宏的值后面出现的注释不会被当作宏的值的一部分

#### 没有值的宏

- #define \_DEBUG

- 这类宏是用于条件编辑的，后面有其他的编译预处理指令来检查这个宏是否已经被定义过了（作为判断条件）

#### 预定义的宏

- `__LINE__`    当前所在行的行号;d

- `__FILE__`    源代码文件的文件名;s

- `__DATE__`    编译时候的日期;s

- `__TIME__`    编译时候的时间;s

- `__STDC__`    判断当前使用的是不是标准的C编译器;d （通常是1）

  通常和 `#ifdef` 和 `#if` 一起用

  ```c
  #include <stdio.h>
  
  int main() {
  #ifdef __STDC__
      printf("这是一个标准的 C 编译器，版本宏值为: %d\n", __STDC__);
  #else
      printf("这不是一个标准的 C 编译器\n");
  #endif
      return 0;
  }
  ```

### 条件编译指令

- 条件编译是在**真正编译之前**，由预处理器根据条件决定哪些代码留下来参与编译、哪些代码直接删掉
- 常见用途：调试开关、跨平台代码适配、临时屏蔽大段测试代码、防止头文件重复包含（头文件卫士）
- 每个条件编译块都必须用 `#endif` 收尾，没写会直接报预处理错误

#### `#ifdef` 与 `#ifndef`

- `#ifdef 宏名`：只要这个宏被 `#define` 定义过（哪怕是上面说的「没有值的宏」），就编译中间的代码
- `#ifndef 宏名`：和 `#ifdef` 相反，这个宏**没有**被定义过才编译
- 可以搭配 `#else` 使用，用来写调试日志开关特别顺手

```c
#include <stdio.h>

#define _DEBUG    // 正式发布时注释掉这一行，所有调试输出就会在编译期直接消失

int main(void) {
    int sum = 1 + 2;

#ifdef _DEBUG
    printf("[DEBUG] %s:%d sum = %d\n", __FILE__, __LINE__, sum);
#else
    printf("%d\n", sum);
#endif

#ifndef MAX_SIZE
    #define MAX_SIZE 100    // 外部没定义时再给一个默认值
#endif

    return 0;
}
```

#### `#if`、`#elif` 与 `defined`

- `#ifdef` 只关心「有没有定义」，`#if` 则会计算后面**常量表达式**的值（非 0 为真，0 为假）
- 注意：`#if` 后面只能放编译期常量或宏，**不能放普通的运行期变量**（因为预处理发生在编译之前，变量此时还不存在）
- 多分支用 `#elif`（相当于 `else if`），如果需要同时判断多个宏是否定义，可以配合 `defined(宏名)` 运算符写 `&&`、`||`、`!`

```c
#include <stdio.h>

#define LOG_LEVEL 2

int main(void) {
#if LOG_LEVEL >= 2
    printf("详细日志模式\n");
#elif LOG_LEVEL == 1
    printf("精简日志模式\n");
#else
    printf("关闭日志\n");
#endif

    // 配合 defined() 做组合条件判断（常见于跨平台代码）
#if defined(_WIN32) || defined(_WIN64)
    printf("当前是 Windows 平台\n");
#elif defined(__linux__)
    printf("当前是 Linux 平台\n");
#elif defined(__APPLE__)
    printf("当前是 macOS 平台\n");
#else
    printf("其他平台\n");
#endif

    return 0;
}
```

- 顺手技巧：想临时注释掉一大段代码，用 `#if 0 ... #endif` 比 `/* ... */` 好用得多——C 语言的 `/* */` 不能嵌套，代码里原本有注释就会报错，而 `#if 0` 可以随便嵌套，想恢复时把 `0` 改成 `1` 就行

```c
#if 0
    /* 里面就算本来就带有块注释，也不会产生冲突 */
    printf("这段代码完全不会参与编译\n");
#endif
```

#### 头文件卫士（Include Guard）

- 多文件项目里，同一个 `.h` 头文件经常会被多个文件间接 `#include` 多次；如果里面有 `struct` 定义或 `typedef`，被展开两次编译器就会报「重定义」错误
- 解决办法就是用 `#ifndef` + `#define` + `#endif` 把整个头文件包起来，这套固定写法叫做**头文件卫士**（宏名一般按文件名全大写、点换成下划线，比如 `STUDENT_H`）

```c
// student.h
#ifndef STUDENT_H       // 第 1 次包含时还没定义，进入分支；第 2 次包含时已定义，整段直接跳过
#define STUDENT_H

struct Student {
    char name[32];
    int score;
};

void print_student(const struct Student *s);

#endif // STUDENT_H
```

- 现代写法里也常见在头文件第一行直接写 `#pragma once`，效果和头文件卫士一样，还不用操心宏名写重了；GCC、Clang、MSVC 这些主流编译器都支持，只是它不属于 C 语言官方标准，如果追求最大兼容性还是 `#ifndef` 卫士最稳妥

#### 其他常配合使用的指令

- `#undef 宏名`：取消前面已经定义过的宏；取消后 `#ifdef` 会判定为未定义，也常用来在同一文件里重新定义同名宏
- `#error 报错信息`：预处理执行到这一行时直接终止编译并输出指定提示，适合拦住不支持的平台或漏配的宏
- 命令行传宏：用 GCC / Clang 编译时可以直接写 `gcc -D_DEBUG main.c`（等价于代码开头写了 `#define _DEBUG 1`）或 `gcc -DLOG_LEVEL=2 main.c`，不用改源码就能切换条件编译分支

```c
#if !defined(_WIN32) && !defined(__linux__)
    #error "当前仅支持 Windows 和 Linux 平台"
#endif

#define TEMP_VAL 10
#undef TEMP_VAL         // 取消定义，后面就不再替换 TEMP_VAL 了
```
### 像函数的宏

- #define cube(x) ((x)\*(x)\*(x))      这里的x是没有定义类型的

  比如printf("%d\\n", cube(5)); 就相当于printf("%d\\n", ((5)\*(5)\*(5)));

- 宏可以带参数

### 错误定义的宏

- #define RADTODEG(x) (x \* 57.29578)

  #define RADTODEG(x) (x) \* 57.29578

- 这两个错在哪？代入值进去看看，比如第一个代5+2，实际上是5+2\*57.29578，运算顺序完全反了；第二个代180/RADTODEG(1)，实际是180/(1) \* 57.29578，同样反了

所以引出下面带参数的宏的原则

### 带参数的宏的原则

- 一切都要括号

  - 整个值要括号

  - 参数出现的每个地方都要括号

- #define RADTODEG(x) ((x) \* 57.29578)

### 带参数的宏

- 可以带多个参数

  - #define MIN(a,b) ((a)>(b)?(b):(a))

- 也可以组合（嵌套）使用其他宏

- 在大型程序的代码中使用非常普遍

- 可以非常复杂，如“产生”函数。它的效率比函数要高，但是到处展开所以代码的大小比调用函数来的大，牺牲空间来换取效率

  - 在#(把参数变成字符串)和##(去空格拼接)这两个运算符的帮助下（有兴趣自己去看资料）

- 宏不做类型检查，部分宏会被inline函数替代(感兴趣自己去看资料)

### inline（内联函数）

- **为什么要有 `inline`**：普通函数调用有压栈、跳转、返回的开销；带参数的宏虽然靠文本展开消除了调用开销，但它有两大硬伤——**不做类型检查**，以及**参数可能被求值多次**（比如 `cube(i++)` 会展开成 `((i++)*(i++)*(i++))`，`i` 被莫名其妙加了三次）
- **`inline` 的作用**：C99 引入的关键字，加在函数前面，意思是**建议编译器**在调用处直接把函数体代码展开，省去函数调用开销；同时它仍然是真正的 C 函数，既有完整的**参数类型检查**，参数也**只会求值一次**

```c
#include <stdio.h>

#define CUBE_MACRO(x) ((x) * (x) * (x))

static inline int cube_fn(int x) {
    return x * x * x;
}

int main(void) {
    int a = 2;
    printf("macro: %d, a = %d\n", CUBE_MACRO(a++), a); // 展开成 ((a++)*(a++)*(a++))，行为未定义且 a 自增了 3 次

    int b = 2;
    printf("inline: %d, b = %d\n", cube_fn(b++), b);   // 先算出 b++ 为 2 再传入函数，结果固定是 8，b 只自增 1 次
    return 0;
}
```

- **使用 `inline` 的三个注意点**：
  - **只是「建议」而不是强制**：如果函数体太长、包含复杂循环或递归，编译器可以直接忽略 `inline`，继续按普通函数调用；反过来开启 `-O2` 优化时，哪怕没写 `inline`，编译器也常会自动内联很短的函数
  - **只适合短小、调用频繁的函数**：到处展开会让最终可执行文件体积变大（代码膨胀），和宏一样是用空间换时间
  - **C 语言里最容易踩的坑——放头文件里优先写 `static inline`**：C99 中单独写 `inline` 的链接规则比较特殊，不开优化（`-O0`）时经常直接报 `undefined reference` 链接错误；把短小的内联函数放在 `.h` 头文件里给多个 `.c` 文件共用时，最稳的写法是写成 `static inline`（每个 `.c` 文件各自保留一份内部副本，既不报重定义也不会链接失败）

### 其他编译预处理指令

前面已经介绍过 `#define`、`#include` 和条件编译（`#ifdef` / `#if` / `#elif` / `#else` / `#endif` / `#undef`），实际写 C 项目时还会常碰到下面几类预处理指令：

#### `#error` 与 `#warning`

- `#error 提示信息`：预处理器执行到这一行会**立刻中断编译**并把后面的文字作为错误输出；它不是程序运行时的报错，而是用来在编译期提前拦住错误配置、不兼容的平台或过低的 C 标准版本
- `#warning 提示信息`：和 `#error` 用法一样，但只输出编译警告、**不会中断编译**，常用来标记「某段代码还在测试」或「旧接口即将废弃」（GCC / Clang 长期支持，C23 起正式纳入标准）

```c
// 1. 强制要求至少使用 C11 标准编译
#if !defined(__STDC_VERSION__) || __STDC_VERSION__ < 201112L
    #error "本项目需要 C11 或更高版本的 C 编译器"
#endif

// 2. 检查外部宏配置是否合法
#ifndef BUFFER_SIZE
    #warning "未定义 BUFFER_SIZE，将使用默认值 256"
    #define BUFFER_SIZE 256
#elif BUFFER_SIZE <= 0
    #error "BUFFER_SIZE 必须大于 0"
#endif
```

#### `#pragma`（给编译器下达控制指令）

- `#pragma` 用来向编译器传递一些 C 标准之外、但特定编译器支持的开关指令；如果某个编译器不认识某条 `#pragma`，会直接忽略它而不会报错
- 实际最常用的三个：
  - `#pragma once`：放在 `.h` 头文件第一行，防止头文件被重复包含（效果类似 `#ifndef` 头文件卫士）
  - `#pragma pack(n)` / `#pragma pack()`：临时修改**结构体内存对齐**字节数——写网络协议包、串口帧或二进制文件头时非常常用，改完记得用 `#pragma pack()` 恢复默认对齐，免得影响后面的结构体
  - 临时关闭某条编译器警告：GCC / Clang 用 `#pragma GCC diagnostic ignored "-W..."`，MSVC 用 `#pragma warning(disable: 4996)`（比如在 VS 里关掉 `scanf` 的不安全警告）

```c
#pragma pack(push, 1)   // 保存当前对齐设置，并临时改为按 1 字节紧凑对齐（不插填充字节）
struct PacketHeader {
    unsigned char type; // 1 字节
    int length;         // 4 字节（紧凑排列，sizeof 为 5 而不是默认的 8）
};
#pragma pack(pop)       // 恢复之前的默认对齐方式
```

#### `#line`（修改当前行号与文件名）

- 语法：`#line 行号` 或 `#line 行号 "文件名"`，执行后会把下一行的 `__LINE__` 和 `__FILE__` 改成指定值
- 平时手写 C 代码几乎不用它，主要是**代码生成工具**（比如词法/语法分析器生成器 Flex、Bison）把模板翻译成 `.c` 文件时插入 `#line`，这样编译报错时能直接指出原始模板里的对应行号，而不是生成后的 `.c` 文件行号

#### 顺手补全：宏里的 `#` 与 `##` 运算符

呼应上面「带参数的宏」提到的两个预处理运算符，只能在 `#define` 宏定义里用：

- `#参数`（**字符串化**）：把传进来的参数原样套上双引号变成字符串，用来写调试打印宏非常爽
- `左##右`（**记号拼接**）：把左右两部分去掉空格拼成一个新的标识符（变量名或函数名）

```c
#include <stdio.h>

#define PRINT_INT(expr) printf(#expr " = %d\n", (expr))
#define MAKE_VAR(n)     item_##n

int main(void) {
    int a = 3, b = 4;
    PRINT_INT(a + b);        // 展开为 printf("a + b" " = %d\n", (a + b));  输出: a + b = 7

    int MAKE_VAR(1) = 100;   // 展开为 int item_1 = 100;
    printf("%d\n", item_1);
    return 0;
}
```
## 大程序结构

我们一直在做分而治之的事情

- main()里的代码太长了适合分成几个函数

- 一个源代码文件太长了适合分成几个文件

- 两个独立的源代码文件不能编译形成可执行的程序

### 项目

- 在 Dev-C++ 这类传统 IDE 里，多文件需要先「新建项目」再把 `.c` 文件加进去，点编译时 IDE 会自动把项目里所有 `.c` 文件编译并链接在一起
- **在 VS Code 里没有「新建项目」这个按钮**：把同一个程序用到的多个 `.c` / `.h` 文件放进**同一个文件夹**，用 VS Code「文件 → 打开文件夹（Open Folder）」，这个文件夹就是一个项目
- **最常见的坑**：VS Code 装完 C/C++ 插件后，默认按右上角运行或默认构建任务只编译**当前打开的那一个 `.c` 文件**（`${file}`）；所以 `main.c` 调用了 `max.c` 里的函数时，直接点运行会报 `undefined reference to '...'`（链接错误，因为压根没把 `max.c` 编进去）
- 在 VS Code 里把多个源文件编译链接起来，常见有三种做法：

#### 1. 直接在集成终端用 `gcc`（最推荐，能看清「编译」和「链接」）

按 `` Ctrl + ` `` 打开 VS Code 底部终端，直接把所有 `.c` 文件一起交给 `gcc`（注意：`.h` 头文件不用写进命令里，它会被 `#include` 自动展开）：

```bash
# 方式 A：一步编译并链接（推荐新手平时直接这样跑）
gcc main.c max.c -o app.exe
./app.exe

# 文件多时也可以直接用通配符编当前目录全部 .c
gcc *.c -o app.exe
```

部分 IDE 把「编译」和「构建」拆成两个按钮，在命令行里其实就是拆成两步：

```bash
# 第一步（编译）：加 -c 只编译单个源文件，生成目标文件 .o，不做链接
gcc -c main.c -o main.o
gcc -c max.c -o max.o

# 第二步（构建 / 链接）：把所有 .o 目标文件链接成最终的可执行程序
gcc main.o max.o -o app.exe
```

这样拆开的好处是：如果只改了 `max.c`，只要重新 `gcc -c max.c -o max.o` 再重新链接就行，不用把没改过的源文件全部重编一遍。

#### 2. 修改 `.vscode/tasks.json`（保留一键构建与 `F5` 调试）

如果还是想在 VS Code 里按快捷键 `Ctrl + Shift + B` 一键编译、或者按 `F5` 打断点调试多文件项目：

- 顶部菜单点「终端 → 配置默认生成任务（Configure Default Build Task）」→ 选择 `C/C++: gcc.exe 生成活动文件`，VS Code 会在当前文件夹下自动生成 `.vscode/tasks.json`
- 打开 `.vscode/tasks.json`，在 `args` 里把单文件参数 `"${file}"` 改成 `"${fileDirname}\\*.c"`（让 `gcc` 编译当前目录下的所有 `.c` 文件），把输出文件改成固定名字 `"${fileDirname}\\app.exe"`：

```json
{
  "tasks": [
    {
      "type": "cppbuild",
      "label": "C/C++: gcc.exe 生成多文件项目",
      "command": "gcc",
      "args": [
        "-fdiagnostics-color=always",
        "-g",
        "${fileDirname}\\*.c",
        "-o",
        "${fileDirname}\\app.exe"
      ]
    }
  ]
}
```

- 如果要用 `F5` 断点调试，同步检查 `.vscode/launch.json` 里的 `"program"` 路径是否也指向 `"${fileDirname}\\app.exe"`，且 `"preLaunchTask"` 和上面 `tasks.json` 里的 `"label"` 名字一致
- **注意**：一个多文件项目文件夹里**只能有一个 `main()` 函数**——平时练习题如果把好多道题的 `.c` 堆在同一个文件夹里（每个文件都有 `main`），用 `*.c` 就会报 `multiple definition of 'main'`，所以**每个多文件项目单独建一个子文件夹**最省心
- 另外，如果你装了 Code Runner 插件，它默认也是只编译当前单文件，做多文件练习时不要点它的 Run Code，改用上面的终端命令或 `Ctrl + Shift + B`

#### 3. 更大的项目：用 `Makefile` 或 `CMake`（了解即可）

- 当项目文件变成几十上百个、还分了 `src/` 和 `include/` 子目录时，手动敲 `gcc` 或靠 `*.c` 就不够用了
- 这时会在项目根目录写一个 `Makefile` 或 `CMakeLists.txt` 来描述「哪些文件需要编译、怎么链接」；在 VS Code 里装官方的 **CMake Tools** 插件后，就能像 Dev-C++ / Visual Studio 一样点按钮自动完成增量编译、链接和调试

### 编译单元

- **一个 `.c` 文件就是一个编译单元**（严格来说，是这个 `.c` 文件经过预处理、把所有 `#include` 头文件和宏展开之后的整份源码）
- **编译器每次编译只单独处理一个编译单元**，彼此之间互不可见——这也是为什么在 `main.c` 里调用 `max.c` 的函数时，必须先写函数声明（或 `#include "max.h"`），不然编译器处理 `main.c` 这个编译单元时根本不知道 `max` 长什么样
- **编译单元和 `.o` 的区别（输入 vs 产物）**：`.o`（目标文件，MSVC 下叫 `.obj`）**不是**编译单元本身，而是**把一个编译单元编译完后生成出来的半成品**——完整流程是：
  - `1 个 .c 文件（编译单元）` → `gcc -c` 编译 → `1 个 .o 目标文件`
  - 所有 `.o` 目标文件 → 链接器（Linker）把跨文件的函数和变量地址对上号 → 最终的 `.exe` 可执行文件



