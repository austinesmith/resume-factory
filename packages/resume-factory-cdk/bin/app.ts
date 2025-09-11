#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";
import { VueAppStack } from "../lib/ui-stack";

const app = new App();
new VueAppStack(app, "VueAppStack", {});