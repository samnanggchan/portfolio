"use client";

import { useMemo } from "react";
import { useTheme } from "next-themes";
import BlurFade from "@/components/magicui/blur-fade";
import { IconCloud } from "@/components/magicui/icon-cloud";
import { Docker } from "@/components/ui/svgs/docker";
import { Express, ReactLight } from "@/components/ui/svgs/expressjs";
import { Java } from "@/components/ui/svgs/java";
import { MongoDB } from "@/components/ui/svgs/mongoDB";
import { Mysql } from "@/components/ui/svgs/mysql";
import { NextjsIconDark } from "@/components/ui/svgs/nextjsIconDark";
import { Nodejs } from "@/components/ui/svgs/nodejs";
import { Postgresql } from "@/components/ui/svgs/postgresql";
import { Python } from "@/components/ui/svgs/python";
import { SpringBoot } from "@/components/ui/svgs/springBoot";
import { Typescript } from "@/components/ui/svgs/typescript";
import {
  CloudflareIcon,
  Css3Icon,
  GithubBrandIcon,
  GitIcon,
  Html5Icon,
  Javascript,
  JwtIcon,
  KeycloakIcon,
  NextjsIconLight,
  NginxIcon,
  PhpIcon,
  RedisIcon,
  ShadcnIcon,
  TailwindCss,
  TurborepoIcon,
  VercelIcon,
} from "@/components/ui/svgs/stack-icons";
import { DATA } from "@/data/resume";

const EXTRA_FRAMEWORKS = [
  "Tailwind CSS",
  "Redis",
  "Keycloak",
  "OAuth2",
  "Nginx",
  "Turborepo",
] as const;

export default function SkillsSection() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const cloudIcons = useMemo(() => {
    const monoColor = isDark ? "#F4F4F5" : "#18181B";
    const iconProps = { width: 80, height: 80 };

    return [
      <Java key="java" {...iconProps} />,
      <SpringBoot key="spring-boot" {...iconProps} />,
      isDark ? (
        <NextjsIconLight key="nextjs" {...iconProps} />
      ) : (
        <NextjsIconDark key="nextjs" {...iconProps} />
      ),
      <ReactLight key="react" {...iconProps} />,
      <Typescript key="typescript" {...iconProps} />,
      <Javascript key="javascript" {...iconProps} />,
      <Nodejs key="nodejs" {...iconProps} />,
      <Express key="express" {...iconProps} style={{ color: monoColor }} />,
      <Python key="python" {...iconProps} />,
      <PhpIcon key="php" {...iconProps} />,
      <Postgresql key="postgresql" {...iconProps} />,
      <Mysql key="mysql" {...iconProps} />,
      <MongoDB key="mongodb" {...iconProps} />,
      <RedisIcon key="redis" {...iconProps} />,
      <Docker key="docker" {...iconProps} />,
      <NginxIcon key="nginx" {...iconProps} />,
      <TailwindCss key="tailwind" {...iconProps} />,
      <ShadcnIcon
        key="shadcn"
        {...iconProps}
        style={{ color: monoColor }}
      />,
      <TurborepoIcon key="turborepo" {...iconProps} />,
      <KeycloakIcon key="keycloak" {...iconProps} />,
      <JwtIcon key="jwt" {...iconProps} />,
      <CloudflareIcon key="cloudflare" {...iconProps} />,
      <VercelIcon
        key="vercel"
        {...iconProps}
        style={{ color: monoColor }}
      />,
      <GitIcon key="git" {...iconProps} />,
      <GithubBrandIcon
        key="github"
        {...iconProps}
        style={{ color: monoColor }}
      />,
      <Html5Icon key="html5" {...iconProps} />,
      <Css3Icon key="css3" {...iconProps} />,
    ];
  }, [isDark]);

  return (
    <div className="flex min-h-0 flex-col gap-y-4">
      <h2 id="skills-title" className="text-xl font-bold">
        Technical Skills
      </h2>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Technologies and frameworks I combine to build scalable backend
            services, distributed systems, and modern web applications.
          </p>

          <div className="flex flex-wrap gap-2">
            {DATA.skills.map((skill, id) => (
              <BlurFade key={skill.name} delay={0.03 * id}>
                <div className="flex h-8 w-fit items-center gap-2 rounded-xl border border-border bg-background px-3 ring-2 ring-border/20">
                  {skill.icon && (
                    <skill.icon className="size-4 overflow-hidden rounded object-contain" />
                  )}
                  <span className="text-sm font-medium text-foreground">
                    {skill.name}
                  </span>
                </div>
              </BlurFade>
            ))}

            {EXTRA_FRAMEWORKS.map((name, idx) => (
              <BlurFade
                key={name}
                delay={0.03 * (DATA.skills.length + idx)}
              >
                <div className="flex h-8 w-fit items-center rounded-xl border border-border bg-muted/40 px-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    {name}
                  </span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>

        <div className="relative mx-auto flex items-center justify-center">
          <IconCloud icons={cloudIcons} size={300} showControl={false} />
        </div>
      </div>
    </div>
  );
}
