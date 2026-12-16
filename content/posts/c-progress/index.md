---
title: c语言进阶
date: 2026-11-21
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

- #define用来定义一个宏