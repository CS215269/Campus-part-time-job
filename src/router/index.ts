import type { RouteRecordRaw } from "vue-router"
import { createRouter } from "vue-router"
import { routerConfig } from "@/router/config"
import { registerNavigationGuard } from "@/router/guard"
import { flatMultiLevelRoutes } from "./helper"

const Layouts = () => import("@/layouts/index.vue")

/**
 * @name 常驻路由
 * @description 除了 redirect/403/404/login 等隐藏页面，其他页面建议设置唯一的 Name 属性
 */
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/redirect",
    component: Layouts,
    meta: {
      hidden: true
    },
    children: [
      {
        path: ":path(.*)",
        component: () => import("@/pages/redirect/index.vue")
      }
    ]
  },
  {
    path: "/403",
    component: () => import("@/pages/error/403.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/404",
    component: () => import("@/pages/error/404.vue"),
    meta: {
      hidden: true
    },
    alias: "/:pathMatch(.*)*"
  },
  {
    path: "/login",
    component: () => import("@/pages/login/index.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/register",
    component: () => import("@/pages/register/index.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/welcome",
    component: () => import("@/pages/welcome/index.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/",
    component: Layouts,
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        component: () => import("@/pages/dashboard/index.vue"),
        name: "Dashboard",
        meta: {
          title: "首页",
          svgIcon: "dashboard",
          affix: true
        }
      }
    ]
  }
]

/**
 * @name 动态路由
 * @description 用来放置有权限 (Roles 属性) 的路由
 * @description 必须带有唯一的 Name 属性
 */
export const dynamicRoutes: RouteRecordRaw[] = [
  {
    path: "/permission",
    component: Layouts,
    redirect: "/permission/page-level",
    name: "Permission",
    meta: {
      title: "权限演示",
      elIcon: "Lock",
      // 可以在根路由中设置角色
      roles: ["admin", "editor"],
      alwaysShow: true
    },
    children: [
      {
        path: "page-level",
        component: () => import("@/pages/demo/permission/page-level.vue"),
        name: "PermissionPageLevel",
        meta: {
          title: "页面级",
          // 或者在子路由中设置角色
          roles: ["admin"]
        }
      },
      {
        path: "button-level",
        component: () => import("@/pages/demo/permission/button-level.vue"),
        name: "PermissionButtonLevel",
        meta: {
          title: "按钮级",
          // 如果未设置角色，则表示：该页面不需要权限，但会继承根路由的角色
          roles: undefined
        }
      }
    ]
  },
  {
    path: "/profile",
    component: Layouts,
    redirect: "/profile/index",
    name: "Profile",
    meta: {
      title: "个人信息",
      elIcon: "User",
      roles: ["ROLE_STUDENT", "ROLE_EMPLOYER"]
    },
    children: [
      {
        path: "index",
        component: () => import("@/pages/profile/index.vue"),
        name: "ProfileIndex",
        meta: {
          title: "个人信息",
          elIcon: "User",
          roles: ["ROLE_STUDENT", "ROLE_EMPLOYER"],
          hidden: true
        }
      },
      {
        path: "student",
        component: () => import("@/pages/profile/Student.vue"),
        name: "StudentProfile",
        meta: {
          title: "学生个人信息",
          elIcon: "School",
          roles: ["ROLE_STUDENT"],
          keepAlive: true
        }
      },
      {
        path: "employer",
        component: () => import("@/pages/profile/Employer.vue"),
        name: "EmployerProfile",
        meta: {
          title: "企业信息",
          elIcon: "OfficeBuilding",
          roles: ["ROLE_EMPLOYER"],
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/resume",
    name: "StudentResume",
    component: Layouts,
    meta: {
      title: "我的简历",
      roles: ["ROLE_STUDENT"]
    },
    children: [
      {
        path: "resume",
        component: () => import("@/pages/resume/index.vue"),
        name: "ResumeIndex",
        meta: {
          title: "简历首页",
          elIcon: "Document",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/certificates",
    name: "EmployerCertificates",
    component: Layouts,
    meta: {
      title: "资质认证",
      roles: ["ROLE_EMPLOYER"]
    },
    children: [
      {
        path: "certificates",
        component: () => import("@/pages/profile/certificates/index.vue"),
        name: "CertificatesIndex",
        meta: {
          title: "资质认证",
          elIcon: "Document",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/jobs",
    component: Layouts,
    redirect: "/jobs/list",
    name: "Jobs",
    meta: {
      title: "岗位管理",
      elIcon: "Briefcase",
      roles: ["ROLE_EMPLOYER"],
      alwaysShow: true
    },
    children: [
      {
        path: "list",
        component: () => import("@/pages/jobs/list/index.vue"),
        name: "JobList",
        meta: {
          title: "岗位列表",
          elIcon: "List",
          roles: ["ROLE_EMPLOYER"],
          keepAlive: true
        }
      },
      {
        path: "create",
        component: () => import("@/pages/jobs/create/index.vue"),
        name: "JobCreate",
        meta: {
          title: "发布岗位",
          roles: ["ROLE_EMPLOYER"],
          hidden: true
        }
      },
      {
        path: "edit/:id",
        component: () => import("@/pages/jobs/edit/index.vue"),
        name: "JobEdit",
        meta: {
          title: "编辑岗位",
          roles: ["ROLE_EMPLOYER"],
          hidden: true
        }
      },
      {
        path: "detail/:id",
        component: () => import("@/pages/jobs/detail/index.vue"),
        name: "JobDetail",
        meta: {
          title: "岗位详情",
          roles: ["ROLE_EMPLOYER"],
          hidden: true
        }
      },
      {
        path: "applications",
        component: () => import("@/pages/jobs/student-applications/EmployerApplications.vue"),
        name: "EmployerApplications",
        meta: {
          title: "求职申请",
          roles: ["ROLE_EMPLOYER"],
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/job-market",
    component: Layouts,
    redirect: "/job-market/list",
    name: "JobMarket",
    meta: {
      title: "兼职市场",
      elIcon: "Shop",
      roles: ["ROLE_STUDENT"],
      keepAlive: true
    },
    children: [
      {
        path: "list",
        component: () => import("@/pages/jobs/student-list/index.vue"),
        name: "StudentJobList",
        meta: {
          title: "兼职列表",
          elIcon: "List",
          roles: ["ROLE_STUDENT"],
          keepAlive: true
        }
      },
      {
        path: "detail/:id",
        component: () => import("@/pages/jobs/student-detail/index.vue"),
        name: "StudentJobDetail",
        meta: {
          title: "兼职详情",
          roles: ["ROLE_STUDENT"],
          hidden: true
        }
      },
      {
        path: "applications",
        component: () => import("@/pages/jobs/student-applications/index.vue"),
        name: "StudentApplications",
        meta: {
          title: "申请记录",
          elIcon: "Document",
          roles: ["ROLE_STUDENT"],
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/admin",
    component: Layouts,
    redirect: "/admin/certificates",
    name: "Admin",
    meta: {
      title: "管理员",
      elIcon: "UserFilled",
      roles: ["ROLE_ADMIN"],
      alwaysShow: true
    },
    children: [
      {
        path: "certificates",
        component: () => import("@/pages/admin/certificates/index.vue"),
        name: "AdminCertificates",
        meta: {
          title: "企业资质审核",
          elIcon: "Document",
          roles: ["ROLE_ADMIN"],
          keepAlive: true
        }
      },
      {
        path: "audit-history",
        component: () => import("@/pages/admin/audit-history/index.vue"),
        name: "AdminAuditHistory",
        meta: {
          title: "审核历史",
          elIcon: "Timer",
          roles: ["ROLE_ADMIN"],
          keepAlive: true
        }
      },
      {
        path: "stats",
        component: () => import("@/pages/admin/stats/index.vue"),
        name: "AdminStats",
        meta: {
          title: "统计报表",
          elIcon: "PieChart",
          roles: ["ROLE_ADMIN"],
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/super-admin",
    component: Layouts,
    redirect: "/super-admin/dashboard",
    name: "SuperAdmin",
    meta: {
      title: "实体管理",
      elIcon: "Setting",
      roles: ["ROLE_SUPERADMIN"],
      alwaysShow: true
    },
    children: [
      {
        path: "dashboard",
        component: () => import("@/pages/super-admin/dashboard/index.vue"),
        name: "SuperAdminDashboard",
        meta: {
          title: "系统概览",
          elIcon: "DataLine",
          roles: ["ROLE_SUPERADMIN"],
          keepAlive: true
        }
      },
      {
        path: "users",
        component: () => import("@/pages/super-admin/users/index.vue"),
        name: "SuperAdminUsers",
        meta: {
          title: "用户管理",
          elIcon: "User",
          roles: ["ROLE_SUPERADMIN"],
          keepAlive: true
        }
      },
      {
        path: "students",
        component: () => import("@/pages/super-admin/students/index.vue"),
        name: "SuperAdminStudents",
        meta: {
          title: "学生管理",
          elIcon: "School",
          roles: ["ROLE_SUPERADMIN"],
          keepAlive: true
        }
      },
      {
        path: "employers",
        component: () => import("@/pages/super-admin/employers/index.vue"),
        name: "SuperAdminEmployers",
        meta: {
          title: "企业管理",
          elIcon: "OfficeBuilding",
          roles: ["ROLE_SUPERADMIN"],
          keepAlive: true
        }
      },
      {
        path: "admins",
        component: () => import("@/pages/super-admin/admins/index.vue"),
        name: "SuperAdminAdmins",
        meta: {
          title: "管理员管理",
          elIcon: "UserFilled",
          roles: ["ROLE_SUPERADMIN"],
          keepAlive: true
        }
      }
    ]
  }
]

/** 路由实例 */
export const router = createRouter({
  history: routerConfig.history,
  routes: routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(constantRoutes) : constantRoutes
})

/** 重置路由 */
export function resetRouter() {
  try {
    // 注意：所有动态路由路由必须带有 Name 属性，否则可能会不能完全重置干净
    router.getRoutes().forEach((route) => {
      const { name, meta } = route
      if (name && meta.roles?.length) {
        router.hasRoute(name) && router.removeRoute(name)
      }
    })
  } catch {
    // 强制刷新浏览器也行，只是交互体验不是很好
    location.reload()
  }
}

// 注册路由导航守卫
registerNavigationGuard(router)
